import { getCachedCover, setCachedCover, getCoverCacheKey } from '../utils/storage';
import type { BookRecommendation, BookSearchResult } from '../types/book';

export function upgradeGoogleBookCover(rawUrl: string): string {
  let url = rawUrl.replace(/^http:\/\//i, 'https://');
  url = url.replace('&edge=curl', '');
  if (url.includes('books.google.com/books/content') && !url.includes('fife=')) {
    const separator = url.includes('?') ? '&' : '?';
    url += `${separator}fife=w800-h1200`;
  }
  return url;
}

function normalizeKeyPart(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .trim();
}

export function deduplicateResults(results: BookSearchResult[]): BookSearchResult[] {
  const seen = new Set<string>();
  return results.filter((book) => {
    const key = `${normalizeKeyPart(book.title)}-${normalizeKeyPart(book.author)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function searchBooksForOnboarding(
  query: string,
  curatedResults: BookSearchResult[],
  signal?: AbortSignal
): Promise<BookSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return curatedResults;

  try {
    const params = new URLSearchParams({ q: trimmed });
    const response = await fetch(`/api/books/search?${params}`, { signal });
    if (!response.ok) return curatedResults;

    const data = (await response.json()) as { items?: BookSearchResult[] };
    const apiResults = Array.isArray(data.items) ? data.items : [];
    const combined = [...curatedResults, ...apiResults];
    return deduplicateResults(combined).slice(0, 12);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    return curatedResults;
  }
}

async function fetchSingleCover(
  book: BookRecommendation,
  signal?: AbortSignal
): Promise<string | null> {
  const params = new URLSearchParams({
    title: book.title,
    author: book.author,
  });
  if (book.originalTitle && book.originalTitle !== book.title) {
    params.set('originalTitle', book.originalTitle);
  }
  if (book.isbn) {
    params.set('isbn', book.isbn);
  }

  try {
    const response = await fetch(`/api/books/cover?${params}`, { signal });
    if (!response.ok) return null;
    const data = (await response.json()) as { coverUrl?: string | null };
    return data.coverUrl || null;
  } catch {
    return null;
  }
}

/**
 * Resolves cached/curated covers synchronously (0ms), then fires independent parallel
 * per-book requests so each cover appears the millisecond it resolves without waiting
 * on slower books. Waits at most 750ms for card #0 before opening the Arena.
 */
export async function hydrateRecommendationCovers(
  recommendations: BookRecommendation[],
  onProgress?: (index: number, book: BookRecommendation) => void,
  signal?: AbortSignal
): Promise<BookRecommendation[]> {
  const results = [...recommendations];
  let firstCardPromise: Promise<void> | null = null;

  for (let i = 0; i < results.length; i++) {
    const book = results[i];
    const cacheKey = getCoverCacheKey(book.title, book.author);
    let coverUrl = getCachedCover(cacheKey);

    if (!coverUrl && book.coverUrl) {
      coverUrl = upgradeGoogleBookCover(book.coverUrl);
      setCachedCover(cacheKey, coverUrl);
    }

    if (coverUrl) {
      preloadCover(coverUrl);
      results[i] = { ...book, coverUrl };
      onProgress?.(i, results[i]);
      continue;
    }

    const reqPromise = (async () => {
      if (signal?.aborted) return;
      const url = await fetchSingleCover(book, signal);
      if (!url || signal?.aborted) return;

      setCachedCover(cacheKey, url);
      preloadCover(url);
      results[i] = { ...book, coverUrl: url };
      onProgress?.(i, results[i]);
    })();

    if (i === 0) {
      firstCardPromise = reqPromise;
    }
  }

  // Only wait briefly (max 750ms) for card #0 so the Arena opens fast with cover #1 ready
  if (firstCardPromise && !signal?.aborted) {
    const maxWaitPromise = new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 750);
      signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        resolve();
      });
    });
    await Promise.race([firstCardPromise, maxWaitPromise]);
  }

  return results;
}

export function preloadCover(url: string): void {
  if (typeof Image === 'undefined') return;
  const img = new Image();
  img.src = url;
}
