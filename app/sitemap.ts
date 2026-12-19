import type { MetadataRoute } from 'next';
import { getNewsArticles } from '../src/lib/wordpress';

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || 'http://localhost:3000';
  const normalized = raw.startsWith('http') ? raw : `https://${raw}`;
  return normalized.replace(/\/+$/, '');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = resolveSiteUrl();
  const staticRoutes = [
    '/',
    '/about',
    '/history',
    '/ministries',
    '/news',
    '/media',
    '/downloads',
    '/contact',
  ];

  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '/' || route === '/news' ? 'daily' : 'weekly',
    priority: route === '/' ? 1.0 : 0.8,
  }));

  try {
    const articles = await getNewsArticles();
    for (const article of articles) {
      entries.push({
        url: `${baseUrl}/news/${article.slug}`,
        lastModified: new Date(article.modifiedAt || article.publishedAt),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  } catch {
    // Keep static routes indexed even if upstream news feed is temporarily unreachable
  }

  return entries;
}
