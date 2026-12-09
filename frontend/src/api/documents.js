const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const DOCS_BASE = `${API_ORIGIN}/api/documents`;

export function resolveDocumentUrl(url) {
  if (!url) return '';
  if (url.startsWith('/media/') && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

export async function fetchDocuments({ search } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  const query = params.toString();

  const res = await fetch(`${DOCS_BASE}/${query ? `?${query}` : ''}`);
  if (!res.ok) {
    throw new Error(`Failed to load documents (${res.status})`);
  }
  return res.json();
}
