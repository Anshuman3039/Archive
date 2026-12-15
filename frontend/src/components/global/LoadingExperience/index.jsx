import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function LoadingExperience({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      sessionStorage.setItem('archive_welcome_played', 'true');
      onComplete();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleSkip = () => {
    sessionStorage.setItem('archive_welcome_played', 'true');
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-[#F7F4EE] flex flex-col items-center justify-center px-6 select-none"
      role="status"
      aria-label="Welcome to Archive"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center text-center max-w-md"
      >
        <svg viewBox="0 0 96 96" className="w-14 h-14 text-[#B94E14] mb-5" aria-hidden="true">
          <rect x="24" y="8" width="48" height="6" rx="3" fill="currentColor" fillOpacity="0.35" />
          <rect x="16" y="18" width="64" height="6" rx="3" fill="currentColor" fillOpacity="0.6" />
          <rect x="8" y="30" width="80" height="18" rx="5" fill="currentColor" />
          <path
            fillRule="evenodd"
            fill="currentColor"
            d="M19 52h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5zM39.5 64h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7z"
          />
        </svg>

        <h1 className="font-serif text-4xl md:text-5xl text-[#171717] tracking-[0.04em] font-normal mb-3">
          Archive
        </h1>

        <p className="font-sans text-xs md:text-sm italic text-[#6B6B6B] tracking-wide mb-8">
          A personal archive. An open mind. A lifelong curiosity.
        </p>

        <div className="w-44 h-[2px] bg-[#171717]/10 overflow-hidden mb-8">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 2.0, ease: 'easeInOut' }}
            className="w-full h-full bg-[#E8752A]"
          />
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#6B6B6B] hover:text-[#E8752A] transition-colors"
        >
          Enter →
        </button>
      </motion.div>
    </motion.div>
  );
}
