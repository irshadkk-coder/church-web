import type {
  ChurchEvent,
  ChurchMinistry,
  ChurchPage,
  ChurchPdf,
  ChurchVideo,
  HomePagePayload,
  NewsArticle,
  WPCategory,
  WPChurchSettings,
  WPEventCPT,
  WPMinistryCPT,
  WPPage,
  WPPdfCPT,
  WPPost,
  WPVideoCPT,
} from '../types/wordpress';
import {
  estimateReadMinutes,
  extractYouTubeId,
  isSafeUrl,
  stripHtmlTags,
} from './wpSanitizer';
import { parseRevalidateInterval } from '../server/isrCache';
import { validateExternalWordPressUrl } from '../server/urlSafety';
import {
  WP_CATEGORIES_SEED,
  WP_EVENTS_SEED,
  WP_MINISTRIES_SEED,
  WP_PAGES_SEED,
  WP_PDFS_SEED,
  WP_POSTS_SEED,
  WP_SETTINGS_SEED,
  WP_VIDEOS_SEED,
} from '../server/wpDemoStore';

export interface WordPressConfig {
  externalApiUrl: string | null;
  activeEndpointLabel: string;
  source: 'external-wordpress' | 'local-wordpress-demo';
  intervals: {
    pages: number;
    news: number;
    media: number;
    downloads: number;
    settings: number;
  };
}

export function getWordPressConfig(): WordPressConfig {
  const validatedExternal = validateExternalWordPressUrl(process.env.WORDPRESS_API_URL);
  return {
    externalApiUrl: validatedExternal,
    activeEndpointLabel: validatedExternal ?? 'Built-in WordPress Demo Seed',
    source: validatedExternal ? 'external-wordpress' : 'local-wordpress-demo',
    intervals: {
      pages: parseRevalidateInterval(process.env.REVALIDATE_PAGES_SECONDS, 300),
      news: parseRevalidateInterval(process.env.REVALIDATE_NEWS_SECONDS, 60),
      media: parseRevalidateInterval(process.env.REVALIDATE_MEDIA_SECONDS, 120),
      downloads: parseRevalidateInterval(process.env.REVALIDATE_DOWNLOADS_SECONDS, 120),
      settings: parseRevalidateInterval(process.env.REVALIDATE_SETTINGS_SECONDS, 300),
    },
  };
}

interface NextFetchOptions {
  revalidateSeconds: number;
  tags: string[];
}

async function fetchWordPressJson<T>(
  relativePath: string,
  options: NextFetchOptions,
  validateShape: (data: unknown) => data is T,
  fallbackFn: () => T
): Promise<T> {
  const config = getWordPressConfig();
  const normalizedPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;

  if (config.externalApiUrl) {
    const targetUrl = `${config.externalApiUrl}${normalizedPath}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(targetUrl, {
        headers: {
          Accept: 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        next: {
          revalidate: options.revalidateSeconds,
          tags: options.tags,
        },
        signal: controller.signal,
      });

      if (response.ok) {
        const json: unknown = await response.json();
        if (validateShape(json)) {
          return json;
        }
      }
    } catch {
      // Fall back gracefully to local seed data on upstream WordPress failure or invalid JSON
    } finally {
      clearTimeout(timeout);
    }
  }

  return fallbackFn();
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function safeImageUrl(url: string | undefined): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  return isSafeUrl(url) ? url : undefined;
}

function normalizePage(raw: WPPage): ChurchPage {
  const acf = raw.acf;
  const meta = raw.meta;
  const embeddedMedia = raw._embedded?.['wp:featuredmedia']?.[0];
  const embeddedCaption = stripHtmlTags(embeddedMedia?.caption?.rendered ?? '');

  return {
    id: Number(raw.id) || 0,
    slug: String(raw.slug ?? ''),
    title: stripHtmlTags(raw.title?.rendered ?? ''),
    subtitle:
      typeof acf?.subtitle === 'string'
        ? acf.subtitle
        : typeof meta?.subtitle === 'string'
          ? meta.subtitle
          : '',
    excerpt: stripHtmlTags(raw.excerpt?.rendered ?? ''),
    contentHtml: typeof raw.content?.rendered === 'string' ? raw.content.rendered : '',
    modifiedAt: String(raw.modified ?? new Date().toISOString()),
    heroQuote:
      typeof acf?.hero_quote === 'string'
        ? acf.hero_quote
        : typeof meta?.hero_quote === 'string'
          ? meta.hero_quote
          : undefined,
    heroQuoteSource:
      typeof acf?.hero_quote_source === 'string'
        ? acf.hero_quote_source
        : typeof meta?.hero_quote_source === 'string'
          ? meta.hero_quote_source
          : undefined,
    featuredImageUrl: safeImageUrl(
      acf?.featured_image_url ?? meta?.featured_image_url ?? embeddedMedia?.source_url
    ),
    featuredImageCaption:
      typeof acf?.featured_image_caption === 'string'
        ? acf.featured_image_caption
        : typeof meta?.featured_image_caption === 'string'
          ? meta.featured_image_caption
          : embeddedCaption || undefined,
    historicalMilestones: Array.isArray(acf?.historical_milestones)
      ? acf.historical_milestones
      : Array.isArray(meta?.historical_milestones)
        ? meta.historical_milestones
        : [],
    clergyLeadership: Array.isArray(acf?.clergy_leadership)
      ? acf.clergy_leadership
      : Array.isArray(meta?.clergy_leadership)
        ? meta.clergy_leadership
        : [],
    worshipSchedule: Array.isArray(acf?.worship_schedule)
      ? acf.worship_schedule
      : Array.isArray(meta?.worship_schedule)
        ? meta.worship_schedule
        : [],
    coreBeliefs: Array.isArray(acf?.core_beliefs)
      ? acf.core_beliefs
      : Array.isArray(meta?.core_beliefs)
        ? meta.core_beliefs
        : [],
  };
}

function normalizePost(raw: WPPost, categoriesById: Map<number, WPCategory>): NewsArticle {
  const resolvedCategories = (Array.isArray(raw.categories) ? raw.categories : [])
    .map((id) => categoriesById.get(id))
    .filter((cat): cat is WPCategory => Boolean(cat));

  const contentHtml = typeof raw.content?.rendered === 'string' ? raw.content.rendered : '';

  return {
    id: Number(raw.id) || 0,
    slug: String(raw.slug ?? ''),
    title: stripHtmlTags(raw.title?.rendered ?? ''),
    excerpt: stripHtmlTags(raw.excerpt?.rendered ?? ''),
    contentHtml,
    publishedAt: String(raw.date ?? new Date().toISOString()),
    modifiedAt: String(raw.modified ?? raw.date ?? new Date().toISOString()),
    categories: resolvedCategories,
    authorName: raw.acf?.author_name ?? 'Parish Office',
    authorRole: raw.acf?.author_role ?? "St. Mary's Historic Parish",
    featuredImageUrl: safeImageUrl(raw.acf?.featured_image_url),
    featuredImageCaption:
      typeof raw.acf?.featured_image_caption === 'string'
        ? raw.acf.featured_image_caption
        : undefined,
    isPinnedAnnouncement: Boolean(raw.acf?.is_pinned_announcement),
    readMinutes: estimateReadMinutes(contentHtml),
  };
}

function normalizeVideo(raw: WPVideoCPT): ChurchVideo | null {
  const acf = raw.acf;
  const meta = raw.meta;
  const youtubeUrl =
    typeof acf?.youtube_url === 'string' && acf.youtube_url.trim()
      ? acf.youtube_url.trim()
      : typeof meta?.youtube_url === 'string'
        ? meta.youtube_url.trim()
        : '';
  const youtubeId = extractYouTubeId(youtubeUrl);
  if (!youtubeId) return null;

  const rawDescription =
    (typeof acf?.video_description === 'string' && acf.video_description.trim()) ||
    (typeof meta?.video_description === 'string' && meta.video_description.trim()) ||
    raw.excerpt?.rendered ||
    '';

  return {
    id: Number(raw.id) || 0,
    slug: String(raw.slug ?? ''),
    title: stripHtmlTags(raw.title?.rendered ?? ''),
    description: stripHtmlTags(rawDescription),
    youtubeUrl,
    youtubeId,
    speaker: acf?.speaker || meta?.speaker || "St. Mary's Clergy",
    series: acf?.series || meta?.series || 'Parish Media',
    recordedDate: acf?.recorded_date || meta?.recorded_date || raw.date || '',
    duration: acf?.duration || meta?.duration || '',
    scriptureReference: acf?.scripture_reference ?? meta?.scripture_reference,
    featured: Boolean(acf?.featured ?? meta?.featured),
  };
}

function normalizePdf(raw: WPPdfCPT): ChurchPdf | null {
  const acf = raw.acf;
  const meta = raw.meta;
  const pdfUrl =
    typeof acf?.pdf_url === 'string' && acf.pdf_url.trim()
      ? acf.pdf_url.trim()
      : typeof meta?.pdf_url === 'string'
        ? meta.pdf_url.trim()
        : '';
  if (!pdfUrl || !isSafeUrl(pdfUrl)) return null;

  const rawDescription =
    (typeof acf?.pdf_description === 'string' && acf.pdf_description.trim()) ||
    (typeof meta?.pdf_description === 'string' && meta.pdf_description.trim()) ||
    raw.excerpt?.rendered ||
    '';

  return {
    id: Number(raw.id) || 0,
    slug: String(raw.slug ?? ''),
    title: stripHtmlTags(raw.title?.rendered ?? ''),
    description: stripHtmlTags(rawDescription),
    pdfUrl,
    category: acf?.category || meta?.category || 'Parish Publications',
    fileSize: acf?.file_size || meta?.file_size || 'PDF',
    pageCount: Number(acf?.page_count ?? meta?.page_count) || 1,
    publishedDate: acf?.published_date || meta?.published_date || raw.date || '',
    issueNumber: acf?.issue_number ?? meta?.issue_number,
    summarySections: Array.isArray(acf?.summary_sections)
      ? acf.summary_sections
      : Array.isArray(meta?.summary_sections)
        ? meta.summary_sections
        : [],
  };
}

function normalizeEvent(raw: WPEventCPT): ChurchEvent {
  const acf = raw.acf;
  const meta = raw.meta;
  return {
    id: Number(raw.id) || 0,
    slug: String(raw.slug ?? ''),
    title: stripHtmlTags(raw.title?.rendered ?? ''),
    summary: stripHtmlTags(raw.excerpt?.rendered ?? ''),
    eventDate: acf?.event_date || meta?.event_date || raw.date || '',
    eventTime: acf?.event_time || meta?.event_time || '',
    location: acf?.location || meta?.location || 'Main Sanctuary',
    liturgicalSeason: acf?.liturgical_season ?? meta?.liturgical_season,
    contactEmail: acf?.contact_email ?? meta?.contact_email,
  };
}

function normalizeMinistry(raw: WPMinistryCPT): ChurchMinistry {
  const acf = raw.acf;
  const meta = raw.meta;
  return {
    id: Number(raw.id) || 0,
    slug: String(raw.slug ?? ''),
    title: stripHtmlTags(raw.title?.rendered ?? ''),
    summary: stripHtmlTags(raw.excerpt?.rendered ?? ''),
    contentHtml: typeof raw.content?.rendered === 'string' ? raw.content.rendered : '',
    category: acf?.category || meta?.category || 'Parish Ministry',
    meetingSchedule: acf?.meeting_schedule || meta?.meeting_schedule || '',
    location: acf?.location || meta?.location || '',
    leaderName: acf?.leader_name || meta?.leader_name || 'Parish Office',
    leaderEmail: acf?.leader_email || meta?.leader_email || 'office@stmaryshistoricparish.org',
    featuredImageUrl: safeImageUrl(acf?.featured_image_url ?? meta?.featured_image_url),
  };
}

export async function getChurchSettings(): Promise<WPChurchSettings> {
  const config = getWordPressConfig();
  if (config.externalApiUrl) {
    const baseRoot = config.externalApiUrl.replace(/\/wp\/v2$/, '');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(`${baseRoot}/parish/v1/settings`, {
        headers: {
          Accept: 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        next: {
          revalidate: config.intervals.settings,
          tags: ['settings'],
        },
        signal: controller.signal,
      });

      if (response.ok) {
        const json: unknown = await response.json();
        if (isObjectRecord(json) && typeof json.church_name === 'string') {
          return {
            ...WP_SETTINGS_SEED,
            ...(json as Partial<WPChurchSettings>),
            coordinates: isObjectRecord(json.coordinates)
              ? {
                  lat: Number(json.coordinates.lat) || WP_SETTINGS_SEED.coordinates.lat,
                  lng: Number(json.coordinates.lng) || WP_SETTINGS_SEED.coordinates.lng,
                }
              : WP_SETTINGS_SEED.coordinates,
            social_links: isObjectRecord(json.social_links)
              ? {
                  ...WP_SETTINGS_SEED.social_links,
                  ...(json.social_links as WPChurchSettings['social_links']),
                }
              : WP_SETTINGS_SEED.social_links,
            worship_schedule: Array.isArray(json.worship_schedule)
              ? (json.worship_schedule as WPChurchSettings['worship_schedule'])
              : WP_SETTINGS_SEED.worship_schedule,
          };
        }
      }
    } catch {
      // Fallback gracefully to seeded church settings
    } finally {
      clearTimeout(timeout);
    }
  }

  return WP_SETTINGS_SEED;
}

export async function getCategories(): Promise<WPCategory[]> {
  const config = getWordPressConfig();
  return fetchWordPressJson<WPCategory[]>(
    '/categories?per_page=50',
    { revalidateSeconds: config.intervals.news, tags: ['news'] },
    (data): data is WPCategory[] => Array.isArray(data),
    () => WP_CATEGORIES_SEED
  );
}

export function getStaticSeedPageBySlug(slug: string): ChurchPage | null {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const match = WP_PAGES_SEED.find((page) => page.slug === safeSlug);
  return match ? normalizePage(match) : null;
}

export async function getPageBySlug(slug: string): Promise<ChurchPage | null> {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const config = getWordPressConfig();

  const pages = await fetchWordPressJson<WPPage[]>(
    `/pages?slug=${encodeURIComponent(safeSlug)}&_embed`,
    {
      revalidateSeconds: config.intervals.pages,
      tags: ['pages', `page:${safeSlug}`],
    },
    (data): data is WPPage[] => Array.isArray(data),
    () => WP_PAGES_SEED.filter((page) => page.slug === safeSlug)
  );

  const match = pages[0];
  return match ? normalizePage(match) : null;
}

export async function getNewsArticles(): Promise<NewsArticle[]> {
  const config = getWordPressConfig();
  const [categories, posts] = await Promise.all([
    getCategories(),
    fetchWordPressJson<WPPost[]>(
      '/posts?per_page=20',
      { revalidateSeconds: config.intervals.news, tags: ['news'] },
      (data): data is WPPost[] => Array.isArray(data),
      () => WP_POSTS_SEED
    ),
  ]);

  const catMap = new Map(categories.map((cat) => [cat.id, cat]));
  return posts
    .map((post) => normalizePost(post, catMap))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export async function getNewsArticleBySlug(slug: string): Promise<NewsArticle | null> {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const config = getWordPressConfig();

  const [categories, posts] = await Promise.all([
    getCategories(),
    fetchWordPressJson<WPPost[]>(
      `/posts?slug=${encodeURIComponent(safeSlug)}`,
      {
        revalidateSeconds: config.intervals.news,
        tags: ['news', `post:${safeSlug}`],
      },
      (data): data is WPPost[] => Array.isArray(data),
      () => WP_POSTS_SEED.filter((post) => post.slug === safeSlug)
    ),
  ]);

  const catMap = new Map(categories.map((cat) => [cat.id, cat]));
  const found = posts[0];
  return found ? normalizePost(found, catMap) : null;
}

export async function getChurchVideos(): Promise<ChurchVideo[]> {
  const config = getWordPressConfig();
  const rawVideos = await fetchWordPressJson<WPVideoCPT[]>(
    '/church_video?per_page=24',
    { revalidateSeconds: config.intervals.media, tags: ['media', 'videos'] },
    (data): data is WPVideoCPT[] => Array.isArray(data),
    () => WP_VIDEOS_SEED
  );

  return rawVideos
    .map(normalizeVideo)
    .filter((video): video is ChurchVideo => video !== null);
}

export async function getChurchPdfs(): Promise<ChurchPdf[]> {
  const config = getWordPressConfig();
  const rawPdfs = await fetchWordPressJson<WPPdfCPT[]>(
    '/church_pdf?per_page=30',
    { revalidateSeconds: config.intervals.downloads, tags: ['downloads', 'pdfs'] },
    (data): data is WPPdfCPT[] => Array.isArray(data),
    () => WP_PDFS_SEED
  );

  const normalized = rawPdfs
    .map(normalizePdf)
    .filter((doc): doc is ChurchPdf => doc !== null);

  if (normalized.length === 0) {
    return WP_PDFS_SEED.map(normalizePdf).filter(
      (doc): doc is ChurchPdf => doc !== null
    );
  }

  return normalized;
}

export async function getChurchEvents(): Promise<ChurchEvent[]> {
  const config = getWordPressConfig();
  const rawEvents = await fetchWordPressJson<WPEventCPT[]>(
    '/church_event?per_page=20',
    { revalidateSeconds: config.intervals.news, tags: ['events'] },
    (data): data is WPEventCPT[] => Array.isArray(data),
    () => WP_EVENTS_SEED
  );

  return rawEvents
    .map(normalizeEvent)
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
}

export async function getChurchMinistries(): Promise<ChurchMinistry[]> {
  const config = getWordPressConfig();
  const rawMinistries = await fetchWordPressJson<WPMinistryCPT[]>(
    '/church_ministry?per_page=24',
    { revalidateSeconds: config.intervals.pages, tags: ['ministries'] },
    (data): data is WPMinistryCPT[] => Array.isArray(data),
    () => WP_MINISTRIES_SEED
  );

  if (rawMinistries.length === 0) {
    return WP_MINISTRIES_SEED.map(normalizeMinistry);
  }

  return rawMinistries.map(normalizeMinistry);
}

export async function getHomePagePayload(): Promise<HomePagePayload> {
  const [settings, homePage, news, events, ministries, videos, pdfs] = await Promise.all([
    getChurchSettings(),
    getPageBySlug('home'),
    getNewsArticles(),
    getChurchEvents(),
    getChurchMinistries(),
    getChurchVideos(),
    getChurchPdfs(),
  ]);

  const featuredOnly = videos.filter((v) => v.featured);

  return {
    settings,
    homePage: homePage ?? normalizePage(WP_PAGES_SEED[0]),
    latestNews: news.slice(0, 3),
    upcomingEvents: events.slice(0, 4),
    ministries: ministries.slice(0, 4),
    featuredVideos: (featuredOnly.length > 0 ? featuredOnly : videos).slice(0, 3),
    latestPdfs: pdfs.slice(0, 3),
  };
}
