/**
 * Next.js App Router (ISR + On-Demand Revalidation) Reference Implementation
 *
 * This reference mirrors the live ISR cache and WordPress REST client running
 * in server.ts and src/server/wordpressService.ts, illustrating how each route
 * maps directly to Next.js App Router static generation + ISR.
 */

export const REVALIDATE_INTERVALS = {
  pages: Number(process.env.REVALIDATE_PAGES_SECONDS ?? 300),
  news: Number(process.env.REVALIDATE_NEWS_SECONDS ?? 60),
  media: Number(process.env.REVALIDATE_MEDIA_SECONDS ?? 120),
  downloads: Number(process.env.REVALIDATE_DOWNLOADS_SECONDS ?? 120),
};

/**
 * Reusable Next.js App Router fetch wrapper using time-based ISR & cache tags:
 *
 *   const posts = await wpFetch<WPPost[]>('/posts?per_page=20', {
 *     revalidate: REVALIDATE_INTERVALS.news,
 *     tags: ['news', 'posts'],
 *   });
 */
export async function wpFetch<T>(
  endpoint: string,
  options: { revalidate: number; tags: string[] }
): Promise<T> {
  const baseUrl = process.env.WORDPRESS_API_URL;
  if (!baseUrl) {
    throw new Error('WORDPRESS_API_URL environment variable is required.');
  }

  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}${endpoint}`, {
    headers: { Accept: 'application/json' },
    // In Next.js App Router, this instructs the Data Cache to serve static output
    // and regenerate in the background after `revalidate` seconds or when tagged:
    // next: { revalidate: options.revalidate, tags: options.tags },
  });

  if (!res.ok) {
    throw new Error(`WordPress REST API error (${res.status}) for ${endpoint}`);
  }
  return (await res.json()) as T;
}
