import React, { useEffect, useMemo, useRef, useState } from 'react';
import { stripMarkdown } from './MarkdownRenderer';

function splitIntoChunks(text) {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [text];
  const chunks = [];
  let current = '';

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if ((current + ' ' + trimmed).length > 260 && current) {
      chunks.push(current.trim());
      current = trimmed;
    } else {
      current = current ? `${current} ${trimmed}` : trimmed;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export default function ListenPlayer({ title, subtitle, content, theme }) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [status, setStatus] = useState('idle'); // idle | playing | paused
  const [rate, setRate] = useState(1);
  const [chunkIndex, setChunkIndex] = useState(0);

  const chunks = useMemo(() => {
    const intro = [title, subtitle].filter(Boolean).join('. ');
    const body = stripMarkdown(content || '');
    const full = [intro, body].filter(Boolean).join('. ');
    return full ? splitIntoChunks(full) : [];
  }, [title, subtitle, content]);

  const activeRef = useRef(false);
  const rateRef = useRef(rate);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported, title]);

  if (!supported || chunks.length === 0) return null;

  const speakChunk = (idx) => {
    if (!activeRef.current || idx >= chunks.length) {
      activeRef.current = false;
      setStatus('idle');
      setChunkIndex(0);
      return;
    }

    setChunkIndex(idx);
    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.rate = rateRef.current;
    utterance.onend = () => {
      if (activeRef.current) {
        speakChunk(idx + 1);
      }
    };
    utterance.onerror = () => {
      activeRef.current = false;
      setStatus('idle');
    };
    window.speechSynthesis.speak(utterance);
  };

  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (status === 'playing') {
      synth.pause();
      setStatus('paused');
      return;
    }
    if (status === 'paused') {
      synth.resume();
      setStatus('playing');
      return;
    }
    synth.cancel();
    activeRef.current = true;
    setStatus('playing');
    speakChunk(0);
  };

  const handleStop = () => {
    activeRef.current = false;
    window.speechSynthesis.cancel();
    setStatus('idle');
    setChunkIndex(0);
  };

  const handleRateChange = (nextRate) => {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (status === 'playing') {
      window.speechSynthesis.cancel();
      activeRef.current = true;
      speakChunk(chunkIndex);
    }
  };

  return (
    <div
      className={`no-print mb-10 flex flex-wrap items-center justify-between gap-3 border ${theme.border} ${theme.tocBg} px-4 py-3`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handlePlayPause}
          className="px-4 py-1.5 text-[11px] font-sans font-semibold uppercase tracking-[0.18em] bg-[#E8752A] text-white hover:bg-[#171717] transition-colors"
        >
          {status === 'playing' ? 'Pause' : status === 'paused' ? 'Resume' : 'Listen'}
        </button>

        {status !== 'idle' && (
          <button
            type="button"
            onClick={handleStop}
            className={`px-3 py-1.5 text-[11px] font-sans uppercase tracking-[0.16em] border ${theme.border} ${theme.muted} hover:text-[#E8752A] transition-colors`}
          >
            Stop
          </button>
        )}

        <span className={`text-xs font-sans ${theme.muted}`}>
          {status === 'idle'
            ? 'Listen to this article'
            : `${status === 'paused' ? 'Paused' : 'Reading'} (${chunkIndex + 1}/${chunks.length})`}
        </span>
      </div>

      <div className={`inline-flex border ${theme.border}`} role="group" aria-label="Playback speed">
        {[1, 1.25, 1.5].map((speed) => (
          <button
            key={speed}
            type="button"
            onClick={() => handleRateChange(speed)}
            className={`px-2.5 py-1 text-[10px] font-sans font-semibold transition-colors ${
              rate === speed
                ? 'bg-[#E8752A] text-white'
                : `${theme.muted} hover:text-[#E8752A]`
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
}
