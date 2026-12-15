const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const CLIMATE_API = `${API_ORIGIN}/api/climate-news/`;
const CACHE_KEY = 'archive_climate_cache_v1';

export function getCachedClimateNews() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function fetchClimateNews() {
  const res = await fetch(CLIMATE_API);
  if (!res.ok) {
    throw new Error(`Failed to load climate feed (${res.status})`);
  }
  const data = await res.json();
  if (Array.isArray(data) && data.length > 0) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }
  return data;
}
