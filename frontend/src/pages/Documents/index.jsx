import React, { useEffect, useState } from 'react';
import { fetchDocuments, resolveDocumentUrl } from '../../api/documents';
import { formatEditorialDate } from '../../components/ArticleCard';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchDocuments({ search: search.trim() || undefined })
      .then((data) => {
        if (active) {
          setDocuments(data);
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
  }, [search]);

  return (
    <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-5xl mx-auto">
        <div className="border-b border-[#171717]/10 pb-10 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] block mb-3">
              Library &amp; Downloads
            </span>
            <h1 className="font-serif text-4xl md:text-6xl text-[#171717] font-normal">
              Documents &amp; Files
            </h1>
            <p className="font-sans text-sm md:text-base text-[#6B6B6B] font-light mt-3 max-w-xl">
              Research notes, reference PDFs, and downloadable documents from the archive.
            </p>
          </div>

          <div className="w-full md:w-72">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              aria-label="Search documents"
              className="w-full bg-white/70 border border-[#171717]/15 px-4 py-2.5 text-sm font-sans text-[#171717] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#E8752A]"
            />
          </div>
        </div>

        {loading && (
          <div className="py-16 text-center font-sans text-sm text-[#6B6B6B]">
            Loading documents...
          </div>
        )}

        {error && (
          <div className="p-6 border border-[#E8752A]/40 bg-[#E8752A]/5 text-sm font-sans text-[#171717]">
            {error}
          </div>
        )}

        {!loading && !error && documents.length === 0 && (
          <div className="py-16 text-center border border-[#171717]/10 bg-white/40 p-8">
            <p className="font-serif text-2xl text-[#171717] mb-2">No documents available yet</p>
            <p className="font-sans text-sm text-[#6B6B6B]">
              Uploaded files and reference documents will appear here.
            </p>
          </div>
        )}

        {!loading && !error && documents.length > 0 && (
          <div className="divide-y divide-[#171717]/10 border-t border-b border-[#171717]/10">
            {documents.map((doc) => {
              const fileHref = resolveDocumentUrl(doc.file_url);
              return (
                <div
                  key={doc.id}
                  className="py-7 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3 text-[10px] font-sans font-bold uppercase tracking-[0.2em]">
                      <span className="px-2 py-0.5 bg-[#E8752A]/15 text-[#E8752A]">
                        {doc.file_extension || 'FILE'}
                      </span>
                      <span className="text-[#6B6B6B]">{doc.category}</span>
                      {doc.file_size && (
                        <>
                          <span className="text-[#171717]/25">•</span>
                          <span className="text-[#6B6B6B] font-medium">{doc.file_size}</span>
                        </>
                      )}
                      <span className="text-[#171717]/25">•</span>
                      <span className="text-[#6B6B6B] font-medium">
                        {formatEditorialDate(doc.created_at)}
                      </span>
                    </div>

                    <h2 className="font-serif text-2xl md:text-3xl text-[#171717] font-normal">
                      {doc.title}
                    </h2>

                    {doc.description && (
                      <p className="font-sans text-sm text-[#6B6B6B] font-light leading-relaxed">
                        {doc.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                    <a
                      href={fileHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 md:flex-initial text-center px-4 py-3 md:py-2.5 text-xs font-sans uppercase tracking-[0.18em] border border-[#171717]/20 text-[#171717] hover:border-[#E8752A] hover:text-[#E8752A] transition-colors"
                    >
                      View
                    </a>
                    <a
                      href={fileHref}
                      download={doc.file_name || true}
                      className="flex-1 md:flex-initial text-center px-5 py-3 md:py-2.5 text-xs font-sans font-semibold uppercase tracking-[0.18em] bg-[#171717] text-[#F7F4EE] hover:bg-[#E8752A] transition-colors"
                    >
                      Download ↓
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
