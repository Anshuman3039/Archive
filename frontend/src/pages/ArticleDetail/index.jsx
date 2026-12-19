import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchArticle, fetchArticles, getCachedArticle } from '../../api/articles';
import ArticleCard, { formatEditorialDate } from '../../components/ArticleCard';
import { CoverMedia } from '../../components/ImmersiveBlocks';
import ListenPlayer from '../../components/ListenPlayer';
import MarkdownRenderer, { extractHeadings } from '../../components/MarkdownRenderer';
import { useBookmarks } from '../../hooks/useBookmarks';

const THEMES = {
  ivory: {
    label: 'Ivory',
    bg: 'bg-[#F7F4EE]',
    text: 'text-[#171717]',
    muted: 'text-[#6B6B6B]',
    border: 'border-[#171717]/15',
    tocBg: 'bg-white/50',
  },
  sepia: {
    label: 'Sepia',
    bg: 'bg-[#EFE7D6]',
    text: 'text-[#2B2318]',
    muted: 'text-[#6E5D46]',
    border: 'border-[#2B2318]/15',
    tocBg: 'bg-[#F7F1E3]/70',
  },
  night: {
    label: 'Night',
    bg: 'bg-[#171717]',
    text: 'text-[#F7F4EE]',
    muted: 'text-[#A8A29E]',
    border: 'border-[#F7F4EE]/15',
    tocBg: 'bg-[#222222]',
  },
};

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const cachedInitial = getCachedArticle(slug);
  const [article, setArticle] = useState(() => cachedInitial);
  const [related, setRelated] = useState([]);
  const [seriesItems, setSeriesItems] = useState([]);
  const [progress, setProgress] = useState(0);
  const [theme, setTheme] = useState(() => localStorage.getItem('archive_reading_theme') || 'ivory');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('archive_reading_size') || 'md');
  const [focusMode, setFocusMode] = useState(false);
  const [copiedType, setCopiedType] = useState('');
  const [loading, setLoading] = useState(() => !cachedInitial);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('archive_reading_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('archive_reading_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (article?.title) {
      document.title = `${article.title} — Archive`;
    }
    return () => {
      document.title = 'Archive — Personal Editorial Journal';
    };
  }, [article?.title]);

  useEffect(() => {
    let active = true;
    const cached = getCachedArticle(slug);
    if (cached) {
      setArticle(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setSeriesItems([]);
    window.scrollTo(0, 0);
    fetchArticle(slug)
      .then((data) => {
        if (active) {
          setArticle(data);
          setError('');
          setLoading(false);
          if (data?.category) {
            fetchArticles({ category: data.category })
              .then((list) => {
                if (active) {
                  setRelated(list.filter((item) => item.slug !== data.slug).slice(0, 3));
                }
              })
              .catch(() => {});
          }
          if (data?.series_name) {
            fetchArticles({ series: data.series_name })
              .then((list) => {
                if (active) setSeriesItems(list);
              })
              .catch(() => {});
          }
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setProgress(pct);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug]);

  const headings = useMemo(() => extractHeadings(article?.content), [article?.content]);
  const tagList = useMemo(
    () =>
      (article?.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [article?.tags]
  );

  const seriesIndex = seriesItems.findIndex((item) => item.slug === article?.slug);
  const prevInSeries = seriesIndex > 0 ? seriesItems[seriesIndex - 1] : null;
  const nextInSeries =
    seriesIndex >= 0 && seriesIndex < seriesItems.length - 1 ? seriesItems[seriesIndex + 1] : null;

  const activeTheme = THEMES[theme] || THEMES.ivory;
  const isDark = theme === 'night';
  const saved = article ? isBookmarked(article.slug) : false;

  const handleCopy = async (type) => {
    if (!article) return;
    const url = window.location.href;
    const year = new Date(article.published_at || article.created_at).getFullYear();
    const text =
      type === 'citation'
        ? `${article.author} (${year}). "${article.title}." Archive. ${url}`
        : url;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(''), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  if (loading) {
    return (
      <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-40 pb-24 px-6 text-center">
        <p className="font-sans text-sm text-[#6B6B6B]">Loading article...</p>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-40 pb-24 px-6 text-center">
        <h1 className="font-serif text-4xl text-[#171717] mb-4">Article Not Found</h1>
        <p className="font-sans text-sm text-[#6B6B6B] mb-8">
          {error || 'This article does not exist or is not published yet.'}
        </p>
        <Link
          to="/articles"
          className="font-sans text-xs uppercase tracking-[0.2em] text-[#171717] hover:text-[#E8752A] border-b border-[#171717] pb-1"
        >
          ← Back to Archive
        </Link>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      className={`min-h-screen transition-colors duration-300 ${activeTheme.bg} ${activeTheme.text} print:!bg-white print:!text-black pt-32 pb-24 px-6 md:px-12`}
    >
      {/* Reading Progress Bar */}
      <div className="no-print fixed top-0 left-0 right-0 h-[3px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#E8752A] transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      <motion.article
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="max-w-4xl mx-auto"
      >
        <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to="/articles"
            className={`text-xs font-sans uppercase tracking-[0.2em] ${activeTheme.muted} hover:text-[#E8752A] transition-colors`}
          >
            ← Back to Articles
          </Link>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Theme Switcher */}
            <div className={`inline-flex border ${activeTheme.border}`} role="group" aria-label="Reading theme">
              {Object.entries(THEMES).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTheme(key)}
                  className={`px-2.5 py-1.5 text-[10px] font-sans uppercase tracking-[0.16em] transition-colors ${
                    theme === key
                      ? 'bg-[#E8752A] text-white'
                      : `${activeTheme.muted} hover:text-[#E8752A]`
                  }`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>

            {/* Font Size Controls */}
            <div className={`inline-flex border ${activeTheme.border}`} role="group" aria-label="Font size">
              {[
                { key: 'sm', label: 'A-' },
                { key: 'md', label: 'A' },
                { key: 'lg', label: 'A+' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFontSize(opt.key)}
                  className={`px-2.5 py-1.5 text-[10px] font-sans font-semibold transition-colors ${
                    fontSize === opt.key
                      ? 'bg-[#E8752A] text-white'
                      : `${activeTheme.muted} hover:text-[#E8752A]`
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Save Bookmark */}
            <button
              type="button"
              onClick={() => toggleBookmark(article.slug)}
              className={`text-[11px] font-sans uppercase tracking-[0.18em] border px-3 py-1.5 transition-colors ${
                saved
                  ? 'border-[#E8752A] text-[#E8752A] bg-[#E8752A]/10'
                  : `${activeTheme.border} ${activeTheme.muted} hover:text-[#E8752A]`
              }`}
            >
              {saved ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              onClick={() => handleCopy('link')}
              className={`text-[11px] font-sans uppercase tracking-[0.18em] ${activeTheme.muted} hover:text-[#E8752A] border ${activeTheme.border} px-3 py-1.5 transition-colors`}
            >
              {copiedType === 'link' ? 'Link Copied' : 'Share'}
            </button>

            <button
              type="button"
              onClick={() => handleCopy('citation')}
              className={`text-[11px] font-sans uppercase tracking-[0.18em] ${activeTheme.muted} hover:text-[#E8752A] border ${activeTheme.border} px-3 py-1.5 transition-colors`}
            >
              {copiedType === 'citation' ? 'Cited!' : 'Cite'}
            </button>

            <button
              type="button"
              onClick={() => setFocusMode((prev) => !prev)}
              className={`text-[11px] font-sans uppercase tracking-[0.18em] border px-3 py-1.5 transition-colors ${
                focusMode
                  ? 'border-[#E8752A] bg-[#E8752A] text-white'
                  : `${activeTheme.border} ${activeTheme.muted} hover:text-[#E8752A]`
              }`}
            >
              {focusMode ? 'Exit Focus' : 'Focus'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className={`text-[11px] font-sans uppercase tracking-[0.18em] ${activeTheme.muted} hover:text-[#E8752A] border ${activeTheme.border} px-3 py-1.5 transition-colors`}
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Print / PDF Masthead */}
        <div className="hidden print:flex items-center gap-2.5 pb-4 mb-8 border-b border-[#171717]/20">
          <svg viewBox="0 0 96 96" className="w-6 h-6 text-[#B94E14] shrink-0" aria-hidden="true">
            <rect x="24" y="8" width="48" height="6" rx="3" fill="currentColor" fillOpacity="0.35" />
            <rect x="16" y="18" width="64" height="6" rx="3" fill="currentColor" fillOpacity="0.6" />
            <rect x="8" y="30" width="80" height="18" rx="5" fill="currentColor" />
            <path
              fillRule="evenodd"
              fill="currentColor"
              d="M19 52h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5zM39.5 64h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7z"
            />
          </svg>
          <span className="font-serif text-lg tracking-[0.04em] text-[#171717]">Archive</span>
        </div>

        <header className="mb-10">
          {article.series_name && (
            <div className="mb-3 text-[11px] font-sans uppercase tracking-[0.22em] text-[#E8752A] font-semibold">
              Series: {article.series_name} • Part {article.series_order}
              {seriesItems.length > 1 ? ` of ${seriesItems.length}` : ''}
            </div>
          )}

          <div className="flex items-center gap-3 text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#E8752A] mb-4">
            <Link to={`/articles?category=${encodeURIComponent(article.category)}`} className="hover:underline">
              {article.category}
            </Link>
            <span className="opacity-30">•</span>
            <span className={`${activeTheme.muted} font-medium`}>{article.read_time_minutes} min read</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal leading-[1.1] mb-5">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className={`font-sans text-lg md:text-xl ${activeTheme.muted} font-light leading-relaxed mb-6`}>
              {article.subtitle}
            </p>
          )}

          <div className={`flex flex-wrap items-center gap-4 text-xs font-sans ${activeTheme.muted} border-t border-b ${activeTheme.border} py-4`}>
            <span>
              By <strong className={`${activeTheme.text} font-medium`}>{article.author}</strong>
            </span>
            <span>•</span>
            <span>{formatEditorialDate(article.published_at || article.created_at)}</span>
          </div>
        </header>

        <ListenPlayer
          title={article.title}
          subtitle={article.subtitle}
          content={article.content}
          theme={activeTheme}
        />

        {(article.cover_video_url || article.cover_image_url) && (
          <figure className="mb-12">
            <div className="overflow-hidden aspect-[16/9] bg-[#171717]/10">
              <CoverMedia
                videoUrl={article.cover_video_url}
                imageUrl={article.cover_image_url}
                alt={article.cover_image_description || article.title}
                autoPlayLoop={false}
              />
            </div>
            {(article.cover_image_description || article.cover_image_credit) && (
              <figcaption className={`mt-2.5 text-xs font-sans ${activeTheme.muted} leading-relaxed flex flex-wrap gap-x-2`}>
                {article.cover_image_description && <span>{article.cover_image_description}</span>}
                {article.cover_image_description && article.cover_image_credit && <span>—</span>}
                {article.cover_image_credit && (
                  <span className="italic">Credit: {article.cover_image_credit}</span>
                )}
              </figcaption>
            )}
          </figure>
        )}

        {headings.length >= 2 && (
          <nav
            aria-label="Table of contents"
            className={`no-print max-w-3xl mx-auto mb-10 border-l-2 border-[#E8752A] ${activeTheme.tocBg} px-6 py-4`}
          >
            <span className="text-[10px] font-sans font-bold uppercase tracking-[0.24em] text-[#E8752A] block mb-2.5">
              Contents
            </span>
            <ul className="space-y-1.5 text-sm font-sans">
              {headings.map((h) => (
                <li key={h.id} className={h.level === 3 ? `pl-4 ${activeTheme.muted}` : activeTheme.text}>
                  <a href={`#${h.id}`} className="hover:text-[#E8752A] transition-colors">
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="max-w-3xl mx-auto">
          <MarkdownRenderer content={article.content} size={fontSize} isDark={isDark} />

          {/* Series Part Navigation */}
          {(prevInSeries || nextInSeries) && (
            <div className={`no-print mt-12 pt-8 border-t ${activeTheme.border} grid grid-cols-1 sm:grid-cols-2 gap-6`}>
              <div>
                {prevInSeries && (
                  <Link to={`/articles/${prevInSeries.slug}`} className="group block">
                    <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#E8752A] block mb-1">
                      ← Previous Part
                    </span>
                    <span className="font-serif text-lg group-hover:text-[#E8752A] transition-colors">
                      {prevInSeries.title}
                    </span>
                  </Link>
                )}
              </div>
              <div className="sm:text-right">
                {nextInSeries && (
                  <Link to={`/articles/${nextInSeries.slug}`} className="group block">
                    <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#E8752A] block mb-1">
                      Next Part →
                    </span>
                    <span className="font-serif text-lg group-hover:text-[#E8752A] transition-colors">
                      {nextInSeries.title}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          )}

          {tagList.length > 0 && (
            <div className={`no-print mt-12 pt-8 border-t ${activeTheme.border} flex flex-wrap items-center gap-2`}>
              <span className={`text-[10px] font-sans font-bold uppercase tracking-[0.2em] ${activeTheme.muted} mr-2`}>
                Topics
              </span>
              {tagList.map((tag) => (
                <Link
                  key={tag}
                  to={`/articles?tag=${encodeURIComponent(tag)}`}
                  className={`px-3 py-1 text-xs font-sans border ${activeTheme.border} ${activeTheme.text} hover:border-[#E8752A] hover:text-[#E8752A] transition-colors`}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Screen Article Attribution & Copyright */}
          <div className={`no-print mt-12 pt-6 border-t ${activeTheme.border} flex flex-wrap items-center justify-between gap-3 text-xs font-sans ${activeTheme.muted}`}>
            <span>
              &copy; {article.published_at ? new Date(article.published_at).getFullYear() : new Date().getFullYear()} {article.author || 'Anshuman'} &middot; Archive. All rights reserved.
            </span>
            <span className="uppercase tracking-[0.18em] text-[10px]">
              {article.category}
            </span>
          </div>

          {/* Print / PDF Copyright Footer */}
          <footer className="hidden print:block mt-14 pt-6 border-t border-[#171717]/20 text-center space-y-1.5">
            <div className="inline-flex items-center justify-center gap-2">
              <svg viewBox="0 0 96 96" className="w-4 h-4 text-[#B94E14]" aria-hidden="true">
                <rect x="24" y="8" width="48" height="6" rx="3" fill="currentColor" fillOpacity="0.35" />
                <rect x="16" y="18" width="64" height="6" rx="3" fill="currentColor" fillOpacity="0.6" />
                <rect x="8" y="30" width="80" height="18" rx="5" fill="currentColor" />
                <path
                  fillRule="evenodd"
                  fill="currentColor"
                  d="M19 52h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5zM39.5 64h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7z"
                />
              </svg>
              <p className="font-serif text-sm text-[#171717] tracking-wide">
                Archive
              </p>
            </div>
            <p className="font-sans text-[11px] text-[#6B6B6B] uppercase tracking-[0.16em]">
              &copy; {new Date().getFullYear()} Archive. All rights reserved.
            </p>
            <p className="font-sans text-[11px] italic text-[#6B6B6B]">
              A personal archive. An open mind. A lifelong curiosity.
            </p>
          </footer>
        </div>
      </motion.article>

      {related.length > 0 && !focusMode && (
        <section className={`no-print max-w-7xl mx-auto mt-20 pt-14 border-t ${activeTheme.border}`}>
          <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.25em] block mb-2">
            Continue Reading
          </span>
          <h2 className="font-serif text-3xl font-normal mb-10">
            More in {article.category}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {related.map((item, idx) => (
              <ArticleCard key={item.id} article={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
