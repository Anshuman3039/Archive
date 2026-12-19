import React from 'react';
import { resolveMediaUrl } from '../api/articles';
import {
  CalloutBlock,
  ChapterBlock,
  CompareBlock,
  GlossaryTerm,
  SlidesBlock,
  SplitStoryBlock,
  StatsBlock,
  TimelineBlock,
  VideoBlock,
} from './ImmersiveBlocks';

export function stripMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*:::(?:chapter|callout|split|timeline|slides|stats|compare|video)?[^\n]*$/gm, '')
    .replace(/^\s*:::\s*$/gm, '')
    .replace(/\[([^\]]+)\]\{[^}]+\}/g, '$1')
    .replace(/^\s{0,3}\[\^[^\]]+\]:.*$/gm, '')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-*]|\d+\.)\s*/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|__|\*|_|`)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyHeading(text) {
  return stripMarkdown(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function extractHeadings(content) {
  if (!content) return [];
  const headings = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    const t = line.trim();
    if (t.startsWith(':::chapter ')) {
      const parts = t.slice(11).split('|').map((s) => s.trim());
      const text = stripMarkdown(parts[1] || parts[0]);
      if (text) headings.push({ level: 2, text, id: slugifyHeading(text) });
    } else if (t.startsWith('### ')) {
      const text = stripMarkdown(t.slice(4));
      if (text) headings.push({ level: 3, text, id: slugifyHeading(text) });
    } else if (t.startsWith('## ')) {
      const text = stripMarkdown(t.slice(3));
      if (text) headings.push({ level: 2, text, id: slugifyHeading(text) });
    } else if (t.startsWith('# ')) {
      const text = stripMarkdown(t.slice(2));
      if (text) headings.push({ level: 2, text, id: slugifyHeading(text) });
    }
  }
  return headings;
}

function isSafeUrl(url) {
  return /^(https?:\/\/|\/)/i.test(url.trim());
}

function renderInline(text, keyPrefix = 'inline', footnotes = {}) {
  const tokens = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[\^[^\]]+\]|\[[^\]]+\]\{[^}]+\}|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key} className="font-semibold text-[#171717]">
          {renderInline(token.slice(2, -2), key, footnotes)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key, footnotes)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key}
          className="px-1.5 py-0.5 bg-[#171717]/8 text-[#171717] text-[0.9em] font-mono rounded-xs"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[^') && token.endsWith(']')) {
      const id = token.slice(2, -1);
      if (footnotes[id]) {
        tokens.push(
          <sup key={key} id={`fnref-${id}`} className="ml-0.5">
            <a
              href={`#fn-${id}`}
              className="text-[#E8752A] font-semibold hover:underline"
              aria-label={`Footnote ${id}`}
            >
              [{id}]
            </a>
          </sup>
        );
      } else {
        tokens.push(token);
      }
    } else if (/^\[([^\]]+)\]\{([^}]+)\}$/.test(token)) {
      const gMatch = token.match(/^\[([^\]]+)\]\{([^}]+)\}$/);
      if (gMatch) {
        tokens.push(<GlossaryTerm key={key} term={gMatch[1]} definition={gMatch[2]} />);
      }
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeUrl(linkMatch[2])) {
        const external = /^https?:\/\//i.test(linkMatch[2]);
        tokens.push(
          <a
            key={key}
            href={linkMatch[2]}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#E8752A] underline underline-offset-4 hover:text-[#171717] transition-colors"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export default function MarkdownRenderer({
  content,
  dropCap = true,
  size = 'md',
  isDark = false,
}) {
  if (!content || !content.trim()) {
    return (
      <p className="font-sans text-sm italic text-[#6B6B6B]">
        Start writing to see your article preview...
      </p>
    );
  }

  const sizeClass =
    size === 'sm'
      ? 'text-sm md:text-base'
      : size === 'lg'
        ? 'text-lg md:text-xl'
        : 'text-base md:text-lg';
  const headingColor = isDark ? 'text-[#F7F4EE]' : 'text-[#171717]';
  const bodyColor = isDark ? 'text-[#E5E0D5]' : 'text-[#171717]/90';

  const rawLines = content.replace(/\r\n/g, '\n').split('\n');
  const footnotes = {};
  const lines = [];

  for (const rawLine of rawLines) {
    const fnMatch = rawLine.match(/^\s{0,3}\[\^([^\]]+)\]:\s*(.+)$/);
    if (fnMatch) {
      footnotes[fnMatch[1]] = fnMatch[2].trim();
    } else {
      lines.push(rawLine);
    }
  }

  const blocks = [];
  let i = 0;
  let firstParagraphSeen = false;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Immersive ::: directives
    if (trimmed.startsWith(':::chapter ')) {
      const parts = trimmed.slice(11).split('|').map((s) => s.trim());
      const eyebrow = parts[0] || 'Chapter';
      const title = parts[1] || eyebrow;
      blocks.push(
        <ChapterBlock
          key={`ch-${i}`}
          id={slugifyHeading(title)}
          eyebrow={eyebrow}
          title={title}
          isDark={isDark}
        />
      );
      i++;
      continue;
    }

    if (trimmed.startsWith(':::callout')) {
      const title = trimmed.slice(10).trim() || 'Key Insight';
      const bodyLines = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        if (lines[i].trim()) bodyLines.push(lines[i].trim());
        i++;
      }
      i++;
      blocks.push(
        <CalloutBlock key={`callout-${i}`} title={title} isDark={isDark}>
          {renderInline(bodyLines.join(' '), `callout-${i}`, footnotes)}
        </CalloutBlock>
      );
      continue;
    }

    if (trimmed.startsWith(':::split ')) {
      const parts = trimmed.slice(9).split('|').map((s) => s.trim());
      const img = parts[0] || '';
      const heading = parts[1] || '';
      const story = parts.slice(2).join(' | ');
      if (isSafeUrl(img)) {
        blocks.push(
          <SplitStoryBlock key={`split-${i}`} imageUrl={img} title={heading} isDark={isDark}>
            {renderInline(story, `split-${i}`, footnotes)}
          </SplitStoryBlock>
        );
      }
      i++;
      continue;
    }

    if (trimmed === ':::timeline') {
      const items = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        const p = lines[i].trim().split('|').map((s) => s.trim());
        if (p[0]) items.push({ date: p[0], title: p[1] || '', desc: p[2] || '' });
        i++;
      }
      i++;
      if (items.length) blocks.push(<TimelineBlock key={`tl-${i}`} items={items} isDark={isDark} />);
      continue;
    }

    if (trimmed === ':::slides') {
      const slides = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        const p = lines[i].trim().split('|').map((s) => s.trim());
        if (p[0] && isSafeUrl(p[0])) slides.push({ image: p[0], title: p[1] || '', caption: p[2] || '' });
        i++;
      }
      i++;
      if (slides.length) blocks.push(<SlidesBlock key={`sl-${i}`} slides={slides} isDark={isDark} />);
      continue;
    }

    if (trimmed === ':::stats') {
      const stats = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        const p = lines[i].trim().split('|').map((s) => s.trim());
        if (p[0]) stats.push({ value: p[0], label: p[1] || '' });
        i++;
      }
      i++;
      if (stats.length) blocks.push(<StatsBlock key={`st-${i}`} items={stats} isDark={isDark} />);
      continue;
    }

    if (trimmed.startsWith(':::compare ')) {
      const p = trimmed.slice(11).split('|').map((s) => s.trim());
      if (isSafeUrl(p[0] || '') && isSafeUrl(p[2] || '')) {
        blocks.push(
          <CompareBlock
            key={`cmp-${i}`}
            beforeImg={p[0]}
            beforeLabel={p[1] || 'Before'}
            afterImg={p[2]}
            afterLabel={p[3] || 'After'}
            credit={p[4] || ''}
          />
        );
      }
      i++;
      continue;
    }

    if (trimmed.startsWith(':::video ')) {
      const p = trimmed.slice(9).split('|').map((s) => s.trim());
      const url = p[0] || '';
      const credit = p[1] || '';
      if (isSafeUrl(url)) blocks.push(<VideoBlock key={`vid-${i}`} url={url} credit={credit} />);
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="bg-[#171717] text-[#F7F4EE] p-5 overflow-x-auto text-sm font-mono leading-relaxed my-6"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Standalone Image with optional credit: ![caption](url "credit")
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (imgMatch) {
      const alt = imgMatch[1] || '';
      const src = imgMatch[2];
      const credit = imgMatch[3] || '';
      if (isSafeUrl(src)) {
        const showAlt = alt && alt !== 'Article image';
        blocks.push(
          <figure key={`img-${i}`} className="my-8">
            <div className="overflow-hidden bg-[#171717]/5">
              <img
                src={resolveMediaUrl(src)}
                alt={alt || 'Article image'}
                className="w-full max-h-[520px] object-cover"
                loading="lazy"
              />
            </div>
            {(showAlt || credit) && (
              <figcaption className="mt-2.5 text-xs font-sans text-[#6B6B6B] leading-relaxed flex flex-wrap gap-x-2">
                {showAlt && <span>{alt}</span>}
                {showAlt && credit && <span>—</span>}
                {credit && <span className="italic">Credit: {credit}</span>}
              </figcaption>
            )}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Markdown Table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|?\s*:?-{3,}/.test(lines[i + 1].trim())
    ) {
      const splitRow = (row) =>
        row
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
      const headers = splitRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i].trim()));
        i++;
      }
      const cellBorder = isDark ? 'border-[#F7F4EE]/15' : 'border-[#171717]/15';
      const headerBg = isDark ? 'bg-[#F7F4EE]/8' : 'bg-[#171717]/5';
      blocks.push(
        <div key={`table-${i}`} className="overflow-x-auto my-8">
          <table className={`w-full border-collapse border ${cellBorder} text-sm`}>
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th
                    key={idx}
                    className={`border ${cellBorder} ${headerBg} ${headingColor} px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider`}
                  >
                    {renderInline(h, `th-${i}-${idx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className={`border ${cellBorder} px-4 py-2.5 align-top`}
                    >
                      {renderInline(r[cIdx] || '', `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="border-t border-[#171717]/15 my-10 w-24 mx-auto" />
      );
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      const text = trimmed.slice(4);
      blocks.push(
        <h3
          key={`h3-${i}`}
          id={slugifyHeading(text)}
          className={`font-serif text-2xl ${headingColor} font-normal mt-8 mb-3 leading-snug scroll-mt-28`}
        >
          {renderInline(text, `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3);
      blocks.push(
        <h2
          key={`h2-${i}`}
          id={slugifyHeading(text)}
          className={`font-serif text-3xl ${headingColor} font-normal mt-10 mb-4 leading-snug scroll-mt-28`}
        >
          {renderInline(text, `h2-${i}`)}
        </h2>
      );
      i++;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      const text = trimmed.slice(2);
      blocks.push(
        <h2
          key={`h1-${i}`}
          id={slugifyHeading(text)}
          className={`font-serif text-3xl md:text-4xl ${headingColor} font-normal mt-10 mb-4 leading-tight scroll-mt-28`}
        >
          {renderInline(text, `h1-${i}`)}
        </h2>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`quote-${i}`}
          className={`border-l-2 border-[#E8752A] pl-6 py-1 my-8 font-serif text-xl md:text-2xl ${headingColor} italic leading-relaxed`}
        >
          {renderInline(quoteLines.join(' '), `quote-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-6 space-y-2 my-4">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-6 space-y-2 my-4">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(':::') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('```') &&
      !/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length === 0) {
      paraLines.push(lines[i].trim());
      i++;
    }

    const useDropCap = dropCap && !firstParagraphSeen;
    firstParagraphSeen = true;

    blocks.push(
      <p
        key={`p-${i}`}
        className={
          useDropCap
            ? `first-letter:font-serif first-letter:text-5xl first-letter:float-left first-letter:mr-3 first-letter:leading-none ${
                isDark ? 'first-letter:text-[#F7F4EE]' : 'first-letter:text-[#171717]'
              }`
            : ''
        }
      >
        {renderInline(paraLines.join(' '), `p-${i}`, footnotes)}
      </p>
    );
  }

  const footnoteEntries = Object.entries(footnotes);

  return (
    <div className={`space-y-6 font-sans ${sizeClass} ${bodyColor} leading-[1.85] font-light break-words`}>
      {blocks}
      {footnoteEntries.length > 0 && (
        <section
          aria-label="Notes and References"
          className={`mt-12 pt-8 border-t ${isDark ? 'border-[#F7F4EE]/15' : 'border-[#171717]/15'}`}
        >
          <h3 className={`font-serif text-xl ${headingColor} font-normal mb-4`}>
            Notes &amp; References
          </h3>
          <ol className="space-y-2.5 text-sm leading-relaxed">
            {footnoteEntries.map(([id, text]) => (
              <li key={id} id={`fn-${id}`} className="flex gap-2.5 scroll-mt-28">
                <span className="text-[#E8752A] font-semibold">[{id}]</span>
                <span>
                  {renderInline(text, `fn-${id}`, footnotes)}{' '}
                  <a
                    href={`#fnref-${id}`}
                    className="no-print text-xs text-[#E8752A] hover:underline ml-1"
                    aria-label={`Back to reference ${id}`}
                  >
                    ↩
                  </a>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
