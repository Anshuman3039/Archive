import React from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <main id="main-content" className="min-h-screen bg-[#F7F4EE] pt-36 pb-24 px-6 md:px-12">
      <div className="max-w-3xl mx-auto">
        <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] block mb-3">
          About This Publication
        </span>
        <h1 className="font-serif text-4xl md:text-6xl text-[#171717] font-normal leading-tight mb-8">
          A space for curiosity, ideas, and thoughtful writing.
        </h1>

        <div className="space-y-6 font-sans text-base text-[#171717]/85 font-light leading-relaxed border-t border-[#171717]/10 pt-8">
          <p>
            Hello, I&apos;m <strong className="font-semibold text-[#171717]">Anshuman Behera</strong>, the creator and writer behind The Editorial Archive.
          </p>
          <p>
            I&apos;m someone who enjoys exploring ideas, questioning perspectives, and understanding
            the world beyond the obvious. My interests span science and technology, history,
            geography, culture, and the many stories that shape our understanding of the world.
          </p>
          <p>
            This publication is my personal space to bring those interests together through articles,
            essays, observations, and reflections. It&apos;s where I document what I learn, explore
            subjects that fascinate me, and share perspectives that I find worth thinking about.
          </p>
          <p>
            I believe curiosity is one of the most valuable ways to learn. Every subject has a
            story worth exploring, every question opens a new perspective, and every idea deserves
            the space to be expressed.
          </p>
          <p>
            The Editorial Archive is a growing collection of my thoughts, discoveries, and
            interests — created not just to publish, but to learn, reflect, and preserve ideas
            along the way.
          </p>
          <p className="font-medium text-[#171717] pt-2">
            A personal archive. An open mind. A lifelong curiosity.
          </p>
          <p className="font-serif text-lg text-[#171717] pt-1">
            — Anshuman Behera
          </p>
        </div>

        <div className="mt-12 border-t border-[#171717]/10 pt-10 space-y-4">
          <span className="text-[10px] font-sans font-bold text-[#E8752A] uppercase tracking-[0.28em] block">
            Contact
          </span>
          <h2 className="font-serif text-3xl text-[#171717] font-normal">
            Get in Touch
          </h2>
          <p className="font-sans text-base text-[#171717]/85 font-light leading-relaxed">
            The Editorial Archive is a personal publication by Anshuman Behera.
          </p>
          <p className="font-sans text-base text-[#171717]/85 font-light leading-relaxed">
            If you&apos;d like to share your thoughts, discuss an article, or get in touch regarding
            something I&apos;ve written, feel free to reach out.
          </p>
          <p className="font-sans text-sm text-[#171717] pt-1">
            Email:{' '}
            <a
              href="mailto:anshumanbehera2024@outlook.com"
              className="text-[#E8752A] hover:text-[#171717] underline underline-offset-4 transition-colors"
            >
              anshumanbehera2024@outlook.com
            </a>
          </p>
        </div>

        <div className="mt-10 flex gap-4">
          <Link
            to="/articles"
            className="bg-[#171717] text-[#F7F4EE] hover:bg-[#E8752A] transition-colors px-6 py-3 text-xs font-sans font-semibold uppercase tracking-[0.2em]"
          >
            Read Archive
          </Link>
        </div>
      </div>
    </main>
  );
}
