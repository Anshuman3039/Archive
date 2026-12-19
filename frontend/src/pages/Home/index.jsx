import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchArticles, getCachedArticles } from '../../api/articles';
import ArticleCard, { formatEditorialDate } from '../../components/ArticleCard';
import { CoverMedia } from '../../components/ImmersiveBlocks';
import { stripMarkdown } from '../../components/MarkdownRenderer';

export default function Home() {
  const cached = getCachedArticles();
  const [articles, setArticles] = useState(() => cached || []);
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchArticles({ status: 'published' })
      .then((data) => {
        if (active) {
          setArticles(data);
          setLoading(false);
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
  }, []);

  const spotlight =
    articles.find((a) => a.is_spotlight) ||
    articles.find((a) => a.featured) ||
    articles[0];
  const featuredList = articles.filter(
    (a) => a.featured && (!spotlight || a.id !== spotlight.id)
  );
  const recent = articles
    .filter((a) => !spotlight || a.id !== spotlight.id)
    .slice(0, 6);

  return (
    <main id="main-content" className="min-h-screen bg-[#F7F4EE]">
      {/* Hero Section: Main Featured Article Spotlight */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-20 px-6 md:px-12 border-b border-[#171717]/10">
        <div className="max-w-7xl mx-auto">
          {loading && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center animate-pulse">
              <div className="lg:col-span-7 aspect-[16/10] bg-[#171717]/10" />
              <div className="lg:col-span-5 space-y-4">
                <div className="h-3 w-36 bg-[#171717]/10" />
                <div className="h-10 w-full bg-[#171717]/10" />
                <div className="h-10 w-3/4 bg-[#171717]/10" />
                <div className="h-4 w-full bg-[#171717]/8 mt-4" />
                <div className="h-4 w-5/6 bg-[#171717]/8" />
                <div className="h-10 w-36 bg-[#171717]/15 mt-6" />
              </div>
            </div>
          )}

          {error && (
            <div className="p-6 border border-[#E8752A]/40 bg-[#E8752A]/5 text-sm font-sans text-[#171717]">
              Could not load articles from Django backend: {error}. Make sure the Django server is running on port 8000.
            </div>
          )}

          {!loading && !error && spotlight && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
            >
              <Link
                to={`/articles/${spotlight.slug}`}
                className="lg:col-span-7 block overflow-hidden aspect-[16/10] bg-[#171717]/5 group"
              >
                <CoverMedia
                  videoUrl={spotlight.cover_video_url}
                  imageUrl={spotlight.cover_image_url}
                  alt={spotlight.cover_image_description || spotlight.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </Link>

              <div className="lg:col-span-5 flex flex-col items-start">
                <div className="flex items-center gap-3 text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#E8752A] mb-4">
                  <span>Featured Spotlight</span>
                  <span className="text-[#171717]/25">•</span>
                  <span>{spotlight.category}</span>
                </div>

                <Link to={`/articles/${spotlight.slug}`}>
                  <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#171717] hover:text-[#E8752A] transition-colors font-normal leading-[1.1] mb-4">
                    {spotlight.title}
                  </h1>
                </Link>

                {spotlight.subtitle && (
                  <p className="font-sans text-base text-[#171717]/80 font-normal leading-relaxed mb-4">
                    {spotlight.subtitle}
                  </p>
                )}

                <p className="font-sans text-sm text-[#6B6B6B] font-light leading-relaxed mb-6">
                  {stripMarkdown(
                    spotlight.excerpt ||
                      (spotlight.content ? spotlight.content.split(/\n\s*\n/)[0] : '')
                  )}
                </p>

                <div className="flex items-center gap-4 text-xs font-sans text-[#6B6B6B] mb-8">
                  <span>By {spotlight.author}</span>
                  <span>•</span>
                  <span>{formatEditorialDate(spotlight.published_at)}</span>
                  <span>•</span>
                  <span>{spotlight.read_time_minutes} min read</span>
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    to={`/articles/${spotlight.slug}`}
                    className="bg-[#171717] text-[#F7F4EE] hover:bg-[#E8752A] transition-colors px-6 py-3 text-xs font-sans font-semibold uppercase tracking-[0.2em]"
                  >
                    Read Essay →
                  </Link>
                  <Link
                    to="/articles"
                    className="font-sans text-xs uppercase tracking-[0.2em] text-[#171717] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-colors"
                  >
                    Browse Archive
                  </Link>
                </div>
              </div>
            </motion.div>
          )}

          {!loading && !error && !spotlight && (
            <div className="max-w-3xl py-8">
              <span className="inline-block text-[11px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] mb-4">
                Archive
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#171717] font-normal leading-[1.08] mb-6">
                Stories, essays, and living perspectives.
              </h1>
              <p className="font-sans text-base text-[#6B6B6B] font-light leading-relaxed max-w-xl">
                Publish an article from your Django backend studio to feature it here in the spotlight.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Articles Section */}
      {!loading && !error && (
        <section className="py-16 md:py-20 px-6 md:px-12 max-w-7xl mx-auto border-b border-[#171717]/10">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.25em] block mb-2">
                Curated Selection
              </span>
              <h2 className="font-serif text-3xl md:text-4xl text-[#171717] font-normal">
                Featured Articles
              </h2>
            </div>
            <Link
              to="/articles"
              className="text-xs font-sans uppercase tracking-[0.2em] text-[#171717] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-colors"
            >
              View All →
            </Link>
          </div>

          {featuredList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {featuredList.map((article, idx) => (
                <ArticleCard key={article.id} article={article} index={idx} />
              ))}
            </div>
          ) : (
            <div className="py-10 border border-[#171717]/10 bg-white/40 px-8 text-center">
              <p className="font-sans text-sm text-[#6B6B6B]">
                Select &ldquo;Add to Featured List&rdquo; in Django Studio to curate articles here.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Recent Publications Grid */}
      {!loading && !error && (
        <section className="py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.25em] block mb-2">
                Latest Dispatches
              </span>
              <h2 className="font-serif text-3xl md:text-4xl text-[#171717] font-normal">
                Recent Publications
              </h2>
            </div>
            <Link
              to="/articles"
              className="text-xs font-sans uppercase tracking-[0.2em] text-[#171717] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-colors"
            >
              View All →
            </Link>
          </div>

          {recent.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {recent.map((article, idx) => (
                <ArticleCard key={article.id} article={article} index={idx} />
              ))}
            </div>
          ) : (
            <div className="py-10 border border-[#171717]/10 bg-white/40 px-8 text-center">
              <p className="font-sans text-sm text-[#6B6B6B]">
                More dispatches will appear here as you publish additional articles.
              </p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
