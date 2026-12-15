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

function scoreVoice(voice) {
  const name = (voice.name || '').toLowerCase();
  const lang = (voice.lang || '').toLowerCase();
  let score = 0;
  if (lang.startsWith('en')) score += 10;
  if (name.includes('natural')) score += 50;
  if (name.includes('neural')) score += 45;
  if (name.includes('online')) score += 40;
  if (name.includes('google')) score += 30;
  if (name.includes('samantha') || name.includes('daniel') || name.includes('aria') || name.includes('jenny')) {
    score += 25;
  }
  if (!voice.localService) score += 15;
  return score;
}

export default function ListenPlayer({ title, subtitle, content, theme }) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [status, setStatus] = useState('idle'); // idle | playing | paused
  const [rate, setRate] = useState(1);
  const [chunkIndex, setChunkIndex] = useState(0);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');

  const chunks = useMemo(() => {
    const intro = [title, subtitle].filter(Boolean).join('. ');
    const body = stripMarkdown(content || '');
    const full = [intro, body].filter(Boolean).join('. ');
    return full ? splitIntoChunks(full) : [];
  }, [title, subtitle, content]);

  const activeRef = useRef(false);
  const rateRef = useRef(rate);
  const voiceRef = useRef(null);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
        .sort((a, b) => scoreVoice(b) - scoreVoice(a));
      setVoices(list);
      if (list.length > 0) {
        setSelectedVoiceURI((prev) => prev || list[0].voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [supported]);

  useEffect(() => {
    voiceRef.current = voices.find((v) => v.voiceURI === selectedVoiceURI) || voices[0] || null;
  }, [voices, selectedVoiceURI]);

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
    if (voiceRef.current) {
      utterance.voice = voiceRef.current;
    }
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

  const handleVoiceChange = (uri) => {
    setSelectedVoiceURI(uri);
    voiceRef.current = voices.find((v) => v.voiceURI === uri) || null;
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
      <div className="flex flex-wrap items-center gap-3">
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

      <div className="flex flex-wrap items-center gap-2">
        {voices.length > 1 && (
          <select
            value={selectedVoiceURI}
            onChange={(e) => handleVoiceChange(e.target.value)}
            aria-label="Select reading voice"
            className={`max-w-[180px] text-[11px] font-sans border ${theme.border} bg-transparent ${theme.text} px-2 py-1 focus:outline-none`}
          >
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI} className="text-[#171717] bg-white">
                {v.name.replace('Microsoft ', '').replace(' Online (Natural)', ' (Natural)')}
              </option>
            ))}
          </select>
        )}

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
    </div>
  );
}
