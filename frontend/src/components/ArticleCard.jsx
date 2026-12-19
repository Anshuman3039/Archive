import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { stripMarkdown } from './MarkdownRenderer';
import { resolveMediaUrl } from '../api/articles';
import { useBookmarks } from '../hooks/useBookmarks';

export function formatEditorialDate(isoDate) {
  if (!isoDate) return 'Draft';
  return new Date(isoDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function ArticleCard({ article, index = 0 }) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const saved = isBookmarked(article.slug);

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.2), ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col border-b border-[#171717]/10 pb-8"
    >
      <Link
        to={`/articles/${article.slug}`}
        className="block overflow-hidden bg-[#171717]/5 aspect-[16/10] mb-5"
      >
        <img
          src={resolveMediaUrl(article.cover_image_url) || '/images/hero-slide-1.jpg'}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
      </Link>

      <div className="flex items-center gap-3 text-[10px] font-sans font-semibold uppercase tracking-[0.22em] text-[#E8752A] mb-2.5">
        <span>{article.category}</span>
        <span className="text-[#171717]/25">•</span>
        <span className="text-[#6B6B6B] font-medium">
          {article.read_time_minutes} min read
        </span>
      </div>

      <Link to={`/articles/${article.slug}`} className="group-hover:text-[#E8752A] transition-colors">
        <h3 className="font-serif text-2xl md:text-3xl text-[#171717] group-hover:text-[#E8752A] transition-colors leading-snug mb-2.5 font-normal">
          {article.title}
        </h3>
      </Link>

      <p className="font-sans text-sm text-[#6B6B6B] font-light leading-relaxed line-clamp-3 mb-5">
        {stripMarkdown(article.excerpt || article.subtitle)}
      </p>

      <div className="mt-auto flex items-center justify-between text-xs font-sans text-[#6B6B6B]">
        <span>By {article.author}</span>
        <div className="flex items-center gap-3">
          <span>{formatEditorialDate(article.published_at || article.created_at)}</span>
          <button
            type="button"
            onClick={() => toggleBookmark(article.slug)}
            aria-label={saved ? 'Remove from saved' : 'Save article'}
            className={`text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border transition-colors ${
              saved
                ? 'border-[#E8752A] text-[#E8752A] bg-[#E8752A]/10'
                : 'border-[#171717]/15 text-[#6B6B6B] hover:border-[#E8752A] hover:text-[#E8752A]'
            }`}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
