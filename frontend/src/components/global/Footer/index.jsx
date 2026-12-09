import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="no-print relative w-full overflow-hidden py-20 md:py-28 px-6 md:px-12 bg-cover bg-center"
      style={{
        backgroundImage: "url('/images/hero-slide-3.jpg')",
        backgroundAttachment: 'scroll',
      }}
    >
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(23, 23, 23, 0.72) 0%, rgba(23, 23, 23, 0.86) 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col space-y-16 md:space-y-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 items-start">
          <div className="md:col-span-7 flex flex-col items-start space-y-4 text-left max-w-md">
            <div className="inline-flex items-center gap-3">
              <svg viewBox="0 0 96 96" className="w-8 h-8 text-[#E8742C] shrink-0" aria-hidden="true">
                <rect x="24" y="8" width="48" height="6" rx="3" fill="currentColor" fillOpacity="0.35" />
                <rect x="16" y="18" width="64" height="6" rx="3" fill="currentColor" fillOpacity="0.6" />
                <rect x="8" y="30" width="80" height="18" rx="5" fill="currentColor" />
                <path
                  fillRule="evenodd"
                  fill="currentColor"
                  d="M19 52h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5zM39.5 64h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7z"
                />
              </svg>
              <h3 className="font-serif text-3xl md:text-4xl text-[#F7F4EE] font-normal tracking-wide">
                Archive
              </h3>
            </div>
            <p className="text-xs md:text-sm font-sans font-light text-[#D0C9BC] leading-relaxed">
              A personal collection of stories, essays, ideas, and reflections on science, technology, history, culture, and everything worth exploring.
            </p>
          </div>

          <div className="md:col-span-4 md:col-start-9 flex flex-col items-start space-y-5 text-left">
            <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.25em] select-none">
              Navigation
            </span>
            <ul className="flex flex-col space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-xs md:text-sm font-sans font-light text-[#F7F4EE] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-all duration-200"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/articles"
                  className="text-xs md:text-sm font-sans font-light text-[#F7F4EE] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-all duration-200"
                >
                  Published Articles
                </Link>
              </li>
              <li>
                <Link
                  to="/documents"
                  className="text-xs md:text-sm font-sans font-light text-[#F7F4EE] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-all duration-200"
                >
                  Documents
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-xs md:text-sm font-sans font-light text-[#F7F4EE] hover:text-[#E8752A] border-b border-transparent hover:border-[#E8752A] pb-0.5 transition-all duration-200"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#F7F4EE]/15 pt-8 flex flex-col items-center text-center space-y-3">
          <p className="text-[10px] font-sans font-light text-[#D0C9BC] tracking-[0.2em] uppercase">
            &copy; {currentYear} Archive. All rights reserved.
          </p>
          <p className="text-[10px] font-sans italic font-light text-[#8C8C8C] tracking-wide max-w-xl leading-relaxed">
            A personal archive. An open mind. A lifelong curiosity.
          </p>
        </div>
      </div>
    </footer>
  );
}
