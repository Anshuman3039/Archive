import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import LoadingExperience from './components/global/LoadingExperience';
import Navbar from './components/global/Navbar';
import Footer from './components/global/Footer';
import Home from './pages/Home';
import ArticlesPage from './pages/Articles';
import ArticleDetailPage from './pages/ArticleDetail';
import ClimatePage from './pages/Climate';
import DocumentsPage from './pages/Documents';
import SavedPage from './pages/Saved';
import AboutPage from './pages/About';

function NotFoundPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-[#F7F4EE]">
      <span className="text-xs font-sans font-semibold text-[#E8752A] uppercase tracking-[0.3em] mb-4">
        404
      </span>
      <h1 className="font-serif text-4xl md:text-6xl text-[#171717] mb-6 font-normal">
        Page Not Found
      </h1>
      <Link
        to="/"
        className="font-sans text-xs md:text-sm tracking-wider uppercase text-[#171717] hover:text-[#E8752A] border-b border-[#171717] hover:border-[#E8752A] pb-1 transition-colors"
      >
        ← Return Home
      </Link>
    </main>
  );
}

export default function App() {
  const [showWelcome, setShowWelcome] = useState(
    () => sessionStorage.getItem('archive_welcome_played') !== 'true'
  );

  return (
    <Router>
      <div className="min-h-screen bg-[#F7F4EE] selection:bg-[#E8752A]/20 text-[#171717] font-sans antialiased flex flex-col">
        <AnimatePresence>
          {showWelcome && (
            <LoadingExperience onComplete={() => setShowWelcome(false)} />
          )}
        </AnimatePresence>

        <Navbar />
        <div className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:slug" element={<ArticleDetailPage />} />
            <Route path="/climate" element={<ClimatePage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
}
