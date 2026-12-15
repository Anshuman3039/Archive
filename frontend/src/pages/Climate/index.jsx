import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchClimateNews, getCachedClimateNews } from '../../api/climate';
import { formatEditorialDate } from '../../components/ArticleCard';

const SOURCES = ['All', 'BBC News', 'The New York Times'];

export default function ClimatePage() {
  const initial = getCachedClimateNews();
  const [items, setItems] = useState(() => initial || []);
  const [selectedSource, setSelectedSource] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(() => !initial);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchClimateNews()
      .then((data) => {
        if (active) {
          setItems(data);
          setError('');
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

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedSource !== 'All' && item.source !== selectedSource) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${item.title} ${item.summary} ${item.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedSource, search]);

  return (
    <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="border-b border-[#171717]/10 pb-10 mb-10">
          <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] block mb-3">
            External RSS Dispatches
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-[#171717] font-normal mb-4">
            Climate &amp; Environment
          </h1>
          <p className="font-sans text-sm md:text-base text-[#6B6B6B] font-light max-w-2xl leading-relaxed">
            Curated climate and environmental reporting aggregated live from{' '}
            <strong className="font-medium text-[#171717]">BBC News</strong> and{' '}
            <strong className="font-medium text-[#171717]">The New York Times</strong>. Click any
            headline to read the full story on the publisher&apos;s site.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-10">
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap sm:overflow-visible">
            {SOURCES.map((source) => (
              <button
                key={source}
                type="button"
                onClick={() => setSelectedSource(source)}
                className={`shrink-0 px-4 py-2 text-[11px] font-sans uppercase tracking-[0.18em] transition-colors border ${
                  selectedSource === source
                    ? 'bg-[#171717] text-[#F7F4EE] border-[#171717]'
                    : 'bg-transparent text-[#6B6B6B] border-[#171717]/15 hover:border-[#E8752A] hover:text-[#E8752A]'
                }`}
              >
                {source}
              </button>
            ))}
          </div>

          <div className="w-full lg:w-72">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter climate stories..."
              aria-label="Filter climate stories"
              className="w-full bg-white/70 border border-[#171717]/15 px-4 py-2.5 text-sm font-sans text-[#171717] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#E8752A]"
            />
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-4">
                <div className="aspect-[16/10] bg-[#171717]/10" />
                <div className="h-3 w-28 bg-[#171717]/10" />
                <div className="h-7 w-full bg-[#171717]/10" />
                <div className="h-4 w-5/6 bg-[#171717]/8" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && items.length === 0 && (
          <div className="p-6 border border-[#E8752A]/40 bg-[#E8752A]/5 text-sm font-sans text-[#171717]">
            Could not load climate feeds right now: {error}.
          </div>
        )}

        {!loading && filteredItems.length === 0 && !error && (
          <div className="py-16 text-center border border-[#171717]/10 bg-white/40 p-8">
            <p className="font-serif text-2xl text-[#171717] mb-2">No matching climate stories</p>
            <p className="font-sans text-sm text-[#6B6B6B]">
              Try clearing your source filter or search query.
            </p>
          </div>
        )}

        {!loading && filteredItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredItems.map((item, idx) => (
              <motion.article
                key={item.link}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.2) }}
                className="group flex flex-col border-b border-[#171717]/10 pb-8"
              >
                {item.image_url && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block overflow-hidden bg-[#171717]/5 aspect-[16/10] mb-5"
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </a>
                )}

                <div className="flex items-center gap-2.5 text-[10px] font-sans font-semibold uppercase tracking-[0.2em] mb-2.5">
                  <span className="text-[#16734A]">{item.source}</span>
                  {item.published_at && (
                    <>
                      <span className="text-[#171717]/25">•</span>
                      <span className="text-[#6B6B6B] font-medium">
                        {formatEditorialDate(item.published_at)}
                      </span>
                    </>
                  )}
                </div>

                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group-hover:text-[#E8752A] transition-colors"
                >
                  <h2 className="font-serif text-2xl text-[#171717] group-hover:text-[#E8752A] transition-colors leading-snug mb-3 font-normal">
                    {item.title}
                  </h2>
                </a>

                {item.summary && (
                  <p className="font-sans text-sm text-[#6B6B6B] font-light leading-relaxed line-clamp-3 mb-5">
                    {item.summary}
                  </p>
                )}

                <div className="mt-auto pt-2">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#171717] hover:text-[#E8752A] border-b border-[#171717]/30 hover:border-[#E8752A] pb-0.5 transition-colors"
                  >
                    Read on {item.source} ↗
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
