export type CanonicalContentType =
  | 'pages'
  | 'news'
  | 'media'
  | 'downloads'
  | 'settings'
  | 'events'
  | 'ministries';

export type WebhookAction =
  | 'create'
  | 'publish'
  | 'update'
  | 'delete'
  | 'trash'
  | 'unpublish';

const CONTENT_TYPE_ALIASES: Record<string, CanonicalContentType> = {
  page: 'pages',
  pages: 'pages',
  post: 'news',
  posts: 'news',
  news: 'news',
  media: 'media',
  video: 'media',
  videos: 'media',
  church_video: 'media',
  download: 'downloads',
  downloads: 'downloads',
  pdf: 'downloads',
  pdfs: 'downloads',
  church_pdf: 'downloads',
  setting: 'settings',
  settings: 'settings',
  church_settings: 'settings',
  parish_settings: 'settings',
  event: 'events',
  events: 'events',
  church_event: 'events',
  ministry: 'ministries',
  ministries: 'ministries',
  church_ministry: 'ministries',
};

const ALLOWED_STATIC_TAGS = new Set([
  'pages',
  'news',
  'media',
  'downloads',
  'settings',
  'events',
  'ministries',
  'home',
  'categories',
  'videos',
  'pdfs',
  'posts',
  'contact',
]);

const ALLOWED_ACTIONS = new Set<WebhookAction>([
  'create',
  'publish',
  'update',
  'delete',
  'trash',
  'unpublish',
]);

const ALLOWED_STATIC_PATHS = new Set([
  '/',
  '/about',
  '/history',
  '/ministries',
  '/news',
  '/media',
  '/downloads',
  '/contact',
]);

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;
const SCOPED_TAG_REGEX = /^(page|post):[a-z0-9]+(?:-[a-z0-9]+)*$/i;
const NEWS_ITEM_PATH_REGEX = /^\/news\/[a-z0-9]+(?:-[a-z0-9]+)*$/i;

export type ParsedRevalidationRequest =
  | {
      ok: true;
      mode: 'tags' | 'path';
      contentType?: CanonicalContentType;
      action?: WebhookAction;
      slug?: string;
      id?: number;
      tags: string[];
      path?: string;
    }
  | {
      ok: false;
      error: string;
    };

export function extractRevalidationSecret(
  headers: Record<string, string | string[] | undefined>,
  body: unknown
): string | undefined {
  const headerVal = headers['x-revalidation-secret'];
  if (typeof headerVal === 'string' && headerVal.trim()) {
    return headerVal.trim();
  }
  if (Array.isArray(headerVal) && typeof headerVal[0] === 'string' && headerVal[0].trim()) {
    return headerVal[0].trim();
  }

  const authVal = headers.authorization;
  const authStr = Array.isArray(authVal) ? authVal[0] : authVal;
  if (typeof authStr === 'string' && /^Bearer\s+/i.test(authStr)) {
    const token = authStr.replace(/^Bearer\s+/i, '').trim();
    if (token) return token;
  }

  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const record = body as Record<string, unknown>;
    if (typeof record.secret === 'string' && record.secret.trim()) {
      return record.secret.trim();
    }
  }

  return undefined;
}

export function isValidSlug(value: string): boolean {
  return value.length >= 1 && value.length <= 120 && SLUG_REGEX.test(value);
}

export function isValidRevalidationPath(value: string): boolean {
  if (!value.startsWith('/') || value.length > 160) return false;
  if (ALLOWED_STATIC_PATHS.has(value)) return true;
  return NEWS_ITEM_PATH_REGEX.test(value);
}

export function isValidCacheTag(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return ALLOWED_STATIC_TAGS.has(normalized) || SCOPED_TAG_REGEX.test(normalized);
}

export function parseRevalidationRequest(body: unknown): ParsedRevalidationRequest {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      error: 'Request body must be a JSON object.',
    };
  }

  const record = body as Record<string, unknown>;

  let action: WebhookAction | undefined;
  if (record.action !== undefined) {
    if (typeof record.action !== 'string') {
      return { ok: false, error: 'Field "action" must be a string.' };
    }
    const normalizedAction = record.action.trim().toLowerCase() as WebhookAction;
    if (!ALLOWED_ACTIONS.has(normalizedAction)) {
      return {
        ok: false,
        error:
          'Unsupported "action". Expected one of: create, publish, update, delete, trash, unpublish.',
      };
    }
    action = normalizedAction;
  }

  let slug: string | undefined;
  if (record.slug !== undefined && record.slug !== null && record.slug !== '') {
    if (typeof record.slug !== 'string') {
      return { ok: false, error: 'Field "slug" must be a string.' };
    }
    const trimmedSlug = record.slug.trim().toLowerCase();
    if (!isValidSlug(trimmedSlug)) {
      return {
        ok: false,
        error: 'Field "slug" must contain only lowercase letters, numbers, and hyphens.',
      };
    }
    slug = trimmedSlug;
  }

  let id: number | undefined;
  if (record.id !== undefined && record.id !== null && record.id !== '') {
    const numericId =
      typeof record.id === 'number'
        ? record.id
        : typeof record.id === 'string' && /^\d+$/.test(record.id.trim())
          ? Number.parseInt(record.id.trim(), 10)
          : NaN;
    if (!Number.isSafeInteger(numericId) || numericId <= 0) {
      return {
        ok: false,
        error: 'Field "id" must be a positive integer.',
      };
    }
    id = numericId;
  }

  const rawContentType =
    record.contentType ?? record.content_type ?? record.postType ?? record.post_type ?? record.type;

  let contentType: CanonicalContentType | undefined;
  if (rawContentType !== undefined && rawContentType !== null && rawContentType !== '') {
    if (typeof rawContentType !== 'string') {
      return { ok: false, error: 'Field "contentType" must be a string.' };
    }
    const mapped = CONTENT_TYPE_ALIASES[rawContentType.trim().toLowerCase()];
    if (!mapped) {
      return {
        ok: false,
        error:
          'Unsupported "contentType". Supported types: pages, news, media, downloads, settings, events, ministries.',
      };
    }
    contentType = mapped;
  }

  let explicitTag: string | undefined;
  if (record.tag !== undefined && record.tag !== null && record.tag !== '') {
    if (typeof record.tag !== 'string') {
      return { ok: false, error: 'Field "tag" must be a string.' };
    }
    const normalizedTag = record.tag.trim().toLowerCase();
    if (!isValidCacheTag(normalizedTag)) {
      return {
        ok: false,
        error:
          'Unsupported "tag". Supported tags: pages, news, media, downloads, settings, events, ministries.',
      };
    }
    explicitTag = normalizedTag;
  }

  let explicitPath: string | undefined;
  if (record.path !== undefined && record.path !== null && record.path !== '') {
    if (typeof record.path !== 'string') {
      return { ok: false, error: 'Field "path" must be a string.' };
    }
    const trimmedPath = record.path.trim();
    if (!isValidRevalidationPath(trimmedPath)) {
      return {
        ok: false,
        error: 'Unsupported "path". Provide a valid parish route starting with "/".',
      };
    }
    explicitPath = trimmedPath;
  }

  if (contentType) {
    // Scope single-page updates to that page tag when slug is provided so unrelated pages remain cached.
    if (contentType === 'pages' && slug) {
      const tags = slug === 'home' ? [`page:${slug}`, 'home'] : [`page:${slug}`];
      return {
        ok: true,
        mode: 'tags',
        contentType,
        action,
        slug,
        id,
        tags,
      };
    }

    return {
      ok: true,
      mode: 'tags',
      contentType,
      action,
      slug,
      id,
      tags: [contentType],
    };
  }

  if (explicitTag) {
    return {
      ok: true,
      mode: 'tags',
      action,
      slug,
      id,
      tags: [explicitTag],
    };
  }

  if (explicitPath) {
    return {
      ok: true,
      mode: 'path',
      action,
      slug,
      id,
      tags: [],
      path: explicitPath,
    };
  }

  return {
    ok: false,
    error:
      'Missing target: provide a valid "contentType" (pages, news, media, downloads, settings), "tag", or "path".',
  };
}
