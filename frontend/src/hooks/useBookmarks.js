import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'archive_saved_slugs';
const SYNC_EVENT = 'archive-bookmarks-changed';

function readSlugs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const [savedSlugs, setSavedSlugs] = useState(() => readSlugs());

  useEffect(() => {
    const sync = () => setSavedSlugs(readSlugs());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleBookmark = useCallback((slug) => {
    const current = readSlugs();
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSavedSlugs(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  const isBookmarked = useCallback(
    (slug) => savedSlugs.includes(slug),
    [savedSlugs]
  );

  return { savedSlugs, toggleBookmark, isBookmarked };
}
