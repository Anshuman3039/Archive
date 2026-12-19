import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchArticles } from '../../api/articles';
import ArticleCard from '../../components/ArticleCard';

const CATEGORIES = [
  'All',
  'Science',
  'Technology',
  'History',
  'Geography',
  'Culture',
  'People',
  'Nature',
  'Food',
  'Ideas',
  'Essay',
  'Article',
];

export default function ArticlesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'All';
  const selectedTag = searchParams.get('tag') || '';
  const searchQuery = searchParams.get('q') || '';

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchArticles({
      status: 'published',
      category: selectedCategory,
      tag: selectedTag || undefined,
      search: searchQuery.trim() || undefined,
    })
      .then((data) => {
        if (active) {
          setArticles(data);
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
  }, [selectedCategory, selectedTag, searchQuery]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || (key === 'category' && value === 'All')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="border-b border-[#171717]/10 pb-10 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] block mb-3">
              Published Archive
            </span>
            <h1 className="font-serif text-4xl md:text-6xl text-[#171717] font-normal">
              All Articles
            </h1>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap sm:overflow-visible -mx-1 px-1">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => updateParam('category', category)}
                className={`shrink-0 px-3.5 py-2 text-[11px] font-sans uppercase tracking-[0.18em] transition-colors border ${
                  selectedCategory === category
                    ? 'bg-[#171717] text-[#F7F4EE] border-[#171717]'
                    : 'bg-transparent text-[#6B6B6B] border-[#171717]/15 hover:border-[#E8752A] hover:text-[#E8752A]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="w-full lg:w-72">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Search articles, authors..."
              aria-label="Search articles"
              className="w-full bg-white/70 border border-[#171717]/15 px-4 py-2.5 text-sm font-sans text-[#171717] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#E8752A]"
            />
          </div>
        </div>

        {selectedTag && (
          <div className="mb-8 flex items-center gap-3 text-xs font-sans">
            <span className="text-[#6B6B6B] uppercase tracking-[0.18em]">Filtered by tag:</span>
            <span className="inline-flex items-center gap-2 bg-[#E8752A]/15 text-[#E8752A] px-3 py-1 font-semibold">
              #{selectedTag}
              <button
                type="button"
                onClick={() => updateParam('tag', '')}
                aria-label="Clear tag filter"
                className="hover:text-[#171717]"
              >
                ×
              </button>
            </span>
          </div>
        )}

        {loading && (
          <div className="py-16 text-center font-sans text-sm text-[#6B6B6B]">
            Loading archive...
          </div>
        )}

        {error && (
          <div className="p-6 border border-[#E8752A]/40 bg-[#E8752A]/5 text-sm font-sans text-[#171717]">
            {error}
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="py-16 text-center border border-[#171717]/10 bg-white/40 p-8">
            <p className="font-serif text-2xl text-[#171717] mb-2">No matching articles found</p>
            <p className="font-sans text-sm text-[#6B6B6B]">
              Try clearing your filter or search query.
            </p>
          </div>
        )}

        {!loading && !error && articles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {articles.map((article, idx) => (
              <ArticleCard key={article.id} article={article} index={idx} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
