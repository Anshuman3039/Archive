import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchArticles } from '../../api/articles';
import ArticleCard from '../../components/ArticleCard';
import { useBookmarks } from '../../hooks/useBookmarks';

export default function SavedPage() {
  const { savedSlugs } = useBookmarks();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchArticles()
      .then((data) => {
        if (active) {
          setArticles(data.filter((a) => savedSlugs.includes(a.slug)));
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [savedSlugs]);

  return (
    <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="border-b border-[#171717]/10 pb-10 mb-12">
          <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] block mb-3">
            Reading List
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-[#171717] font-normal">
            Saved Articles
          </h1>
        </div>

        {loading ? (
          <p className="py-12 text-center font-sans text-sm text-[#6B6B6B]">Loading saved articles...</p>
        ) : articles.length === 0 ? (
          <div className="py-16 text-center border border-[#171717]/10 bg-white/40 p-8">
            <p className="font-serif text-2xl text-[#171717] mb-2">Your reading list is empty</p>
            <p className="font-sans text-sm text-[#6B6B6B] mb-6">
              Click &ldquo;Save&rdquo; on any article to bookmark it here for later reading.
            </p>
            <Link
              to="/articles"
              className="inline-block bg-[#171717] text-[#F7F4EE] hover:bg-[#E8752A] px-6 py-3 text-xs font-sans uppercase tracking-[0.2em] transition-colors"
            >
              Browse Articles
            </Link>
          </div>
        ) : (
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
