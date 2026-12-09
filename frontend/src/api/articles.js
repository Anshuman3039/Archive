import { FALLBACK_ARTICLES } from '../data/fallbackArticles';

const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const API_BASE = `${API_ORIGIN}/api/articles`;

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/media/') && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

async function handleResponse(res) {
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}

function filterFallback({ category, search } = {}) {
  return FALLBACK_ARTICLES.filter((item) => {
    if (item.status !== 'published') return false;
    if (category && category !== 'All' && item.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (search) {
      const q = search.toLowerCase();
      const hay = `${item.title} ${item.subtitle} ${item.excerpt} ${item.content} ${item.author}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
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
    return await handleResponse(res);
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
    return await handleResponse(res);
  } catch {
    const found = FALLBACK_ARTICLES.find((a) => a.slug === slug && a.status === 'published');
    if (found) return found;
    throw new Error('Article not found');
  }
}
