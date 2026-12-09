import { FALLBACK_ARTICLES } from '../data/fallbackArticles';

const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const API_BASE = `${API_ORIGIN}/api/articles`;
const LIST_CACHE_KEY = 'archive_articles_cache_v1';
const DETAIL_CACHE_PREFIX = 'archive_article_cache_v1_';

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/media/') && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

export function getCachedArticles() {
  try {
    const raw = localStorage.getItem(LIST_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function getCachedArticle(slug) {
  try {
    const raw = localStorage.getItem(`${DETAIL_CACHE_PREFIX}${slug}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function handleResponse(res) {
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}

export async function fetchArticles({ category, tag, series, search } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (tag) params.set('tag', tag);
  if (series) params.set('series', series);
  if (search) params.set('search', search);
  const query = params.toString();

  try {
    const res = await fetch(`${API_BASE}/${query ? `?${query}` : ''}`);
    if (!res.ok && res.status >= 500) {
      return [];
    }
    const data = await handleResponse(res);
    if (!query && Array.isArray(data)) {
      try {
        localStorage.setItem(LIST_CACHE_KEY, JSON.stringify(data));
      } catch {}
    }
    return data;
  } catch {
    return [];
  }
}

export async function fetchArticle(slug) {
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/`);
    if (!res.ok && res.status >= 500) {
      const found = FALLBACK_ARTICLES.find((a) => a.slug === slug && a.status === 'published');
      if (found) return found;
    }
    const data = await handleResponse(res);
    try {
      localStorage.setItem(`${DETAIL_CACHE_PREFIX}${slug}`, JSON.stringify(data));
    } catch {}
    return data;
  } catch {
    const cached = getCachedArticle(slug);
    if (cached) return cached;
    const found = FALLBACK_ARTICLES.find((a) => a.slug === slug && a.status === 'published');
    if (found) return found;
    throw new Error('Article not found');
  }
}
