import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { resolveMediaUrl } from '../api/articles';

export function getYouTubeEmbedUrl(url) {
  if (!url) return '';
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : '';
}

export function CoverMedia({ videoUrl, imageUrl, alt, className = 'w-full h-full object-cover', autoPlayLoop = true }) {
  const yt = getYouTubeEmbedUrl(videoUrl);
  if (yt) {
    const embedSrc = autoPlayLoop ? `${yt}?autoplay=1&mute=1&loop=1&playlist=${yt.split('/').pop()}` : yt;
    return (
      <iframe
        src={embedSrc}
        title={alt || 'Featured video'}
        className="w-full h-full border-0"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }
  if (videoUrl) {
    return (
      <video
        src={resolveMediaUrl(videoUrl)}
        poster={resolveMediaUrl(imageUrl) || undefined}
        autoPlay={autoPlayLoop}
        muted={autoPlayLoop}
        loop={autoPlayLoop}
        controls={!autoPlayLoop}
        playsInline
        className={className}
      />
    );
  }
  return (
    <img
      src={resolveMediaUrl(imageUrl) || '/images/hero-slide-1.jpg'}
      alt={alt}
      fetchPriority="high"
      className={className}
    />
  );
}

export function ChapterBlock({ id, eyebrow, title, isDark }) {
  return (
    <motion.div
      id={id}
      data-chapter-title={title}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55 }}
      className="chapter-marker border-l-2 border-[#E8752A] pl-5 my-10 scroll-mt-28"
    >
      <span className="font-sans text-[10px] font-bold uppercase tracking-[0.28em] text-[#E8752A] block mb-1.5">
        {eyebrow}
      </span>
      <h2 className={`font-serif text-3xl md:text-4xl font-normal leading-tight ${isDark ? 'text-[#F7F4EE]' : 'text-[#171717]'}`}>
        {title}
      </h2>
    </motion.div>
  );
}

export function CalloutBlock({ title, children, isDark }) {
  return (
    <motion.aside
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
      className={`my-8 border border-l-4 border-l-[#E8752A] p-6 space-y-2 ${
        isDark ? 'bg-[#222222] border-[#F7F4EE]/15' : 'bg-white/70 border-[#171717]/10'
      }`}
    >
      <span className="font-sans text-[10px] font-bold uppercase tracking-[0.24em] text-[#E8752A] block">
        {title || 'Key Insight'}
      </span>
      <div className="font-sans text-sm md:text-base leading-relaxed">{children}</div>
    </motion.aside>
  );
}

export function SplitStoryBlock({ imageUrl, title, children, isDark }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
      className="my-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
    >
      <div className="md:col-span-6 overflow-hidden aspect-[16/10] bg-[#171717]/5">
        <img
          src={resolveMediaUrl(imageUrl)}
          alt={title || 'Story visual'}
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="md:col-span-6 space-y-3">
        {title && (
          <h3 className={`font-serif text-2xl md:text-3xl font-normal leading-snug ${isDark ? 'text-[#F7F4EE]' : 'text-[#171717]'}`}>
            {title}
          </h3>
        )}
        <div className={`font-sans text-sm md:text-base leading-[1.8] font-light ${isDark ? 'text-[#E5E0D5]' : 'text-[#6B6B6B]'}`}>
          {children}
        </div>
      </div>
    </motion.section>
  );
}

export function TimelineBlock({ items, isDark }) {
  const [active, setActive] = useState(0);
  const borderCol = isDark ? 'border-[#F7F4EE]/20' : 'border-[#171717]/20';
  const titleCol = isDark ? 'text-[#F7F4EE]' : 'text-[#171717]';
  const mutedCol = isDark ? 'text-[#A8A29E]' : 'text-[#6B6B6B]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
      className={`my-10 relative pl-8 border-l ${borderCol} space-y-6`}
    >
      {items.map((item, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => setActive(idx)}
          className="text-left w-full group block relative"
        >
          <span
            className={`absolute -left-[37px] top-1.5 w-3 h-3 rounded-full transition-all ${
              active === idx
                ? 'bg-[#E8752A] ring-4 ring-[#E8752A]/20'
                : 'bg-[#6B6B6B]/40 group-hover:bg-[#E8752A]'
            }`}
          />
          <span className="font-sans text-[10px] font-bold uppercase tracking-[0.22em] text-[#E8752A] block">
            {item.date}
          </span>
          <h4 className={`font-serif text-xl mt-0.5 transition-colors group-hover:text-[#E8752A] ${titleCol}`}>
            {item.title}
          </h4>
          {item.desc && <p className={`font-sans text-sm font-light mt-1 ${mutedCol}`}>{item.desc}</p>}
        </button>
      ))}
    </motion.div>
  );
}

export function SlidesBlock({ slides, isDark }) {
  const [index, setIndex] = useState(0);
  if (!slides.length) return null;
  const total = slides.length;
  const borderCol = isDark ? 'border-[#F7F4EE]/15' : 'border-[#171717]/15';
  const mutedCol = isDark ? 'text-[#A8A29E]' : 'text-[#6B6B6B]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
      className="my-10 space-y-3"
    >
      <div className="flex items-center justify-between font-sans">
        <span className={`text-xs font-mono ${mutedCol}`}>
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + total) % total)}
            className={`px-3 py-1 text-xs uppercase tracking-wider border ${borderCol} hover:border-[#E8752A]`}
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % total)}
            className="px-3 py-1 text-xs uppercase tracking-wider bg-[#171717] text-[#F7F4EE] hover:bg-[#E8752A] transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      <div className={`overflow-hidden border ${borderCol}`}>
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, i) => (
            <div key={i} className="w-full shrink-0">
              {slide.image && (
                <div className="aspect-[16/9] bg-[#171717]/10 overflow-hidden">
                  <img
                    src={resolveMediaUrl(slide.image)}
                    alt={slide.title || `Slide ${i + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}
              {(slide.title || slide.caption) && (
                <div className={`p-5 ${isDark ? 'bg-[#222222]' : 'bg-white/60'}`}>
                  {slide.title && <h4 className="font-serif text-xl mb-1">{slide.title}</h4>}
                  {slide.caption && <p className={`font-sans text-xs ${mutedCol}`}>{slide.caption}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function StatsBlock({ items, isDark }) {
  const borderCol = isDark ? 'border-[#F7F4EE]/15' : 'border-[#171717]/15';
  const mutedCol = isDark ? 'text-[#A8A29E]' : 'text-[#6B6B6B]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5 }}
      className={`my-10 border-t border-b ${borderCol} py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center`}
    >
      {items.map((item, idx) => (
        <div key={idx}>
          <span className="font-serif text-4xl text-[#E8752A] block">{item.value}</span>
          <span className={`font-sans text-[11px] uppercase tracking-[0.2em] ${mutedCol} mt-1.5 block`}>
            {item.label}
          </span>
        </div>
      ))}
    </motion.div>
  );
}

export function CompareBlock({ beforeImg, beforeLabel, afterImg, afterLabel, credit }) {
  const [pos, setPos] = useState(50);

  return (
    <figure className="my-10">
      <div className="relative overflow-hidden aspect-[16/9] border border-[#171717]/15 select-none">
        <img
          src={resolveMediaUrl(afterImg)}
          alt={afterLabel || 'After'}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={resolveMediaUrl(beforeImg)}
            alt={beforeLabel || 'Before'}
            className="w-full h-full object-cover"
          />
        </div>
        <span className="absolute top-3 left-3 bg-[#171717]/75 text-[#F7F4EE] px-2.5 py-1 text-[10px] font-sans uppercase tracking-[0.18em]">
          {beforeLabel || 'Before'}
        </span>
        <span className="absolute top-3 right-3 bg-[#171717]/75 text-[#F7F4EE] px-2.5 py-1 text-[10px] font-sans uppercase tracking-[0.18em]">
          {afterLabel || 'After'}
        </span>
        <div className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#E8752A] text-white flex items-center justify-center text-xs shadow-md">
            ↔
          </div>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={pos}
          aria-label="Compare before and after images"
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
        />
      </div>
      {credit && (
        <figcaption className="mt-2.5 text-center text-xs font-sans italic text-[#6B6B6B]">
          Credit: {credit}
        </figcaption>
      )}
    </figure>
  );
}

export function VideoBlock({ url, credit }) {
  const yt = getYouTubeEmbedUrl(url);
  return (
    <figure className="my-10">
      <div className="aspect-video bg-[#171717] overflow-hidden border border-[#171717]/15">
        {yt ? (
          <iframe
            src={yt}
            title="Embedded video"
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video src={resolveMediaUrl(url)} controls playsInline className="w-full h-full object-cover" />
        )}
      </div>
      {credit && (
        <figcaption className="mt-2.5 text-center text-xs font-sans italic text-[#6B6B6B]">
          Credit: {credit}
        </figcaption>
      )}
    </figure>
  );
}

export function GlossaryTerm({ term, definition }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="border-b-2 border-dotted border-[#E8752A] text-[#E8752A] font-medium hover:opacity-80"
        title={definition}
      >
        {term}
      </button>
      {open && (
        <span className="block my-2 p-3 border border-[#E8752A]/40 bg-[#E8752A]/8 text-xs font-sans leading-relaxed">
          <strong className="uppercase tracking-[0.18em] text-[#E8752A] mr-1.5">{term}:</strong>
          {definition}
        </span>
      )}
    </span>
  );
}
