import { extractYouTubeId, isSafeUrl, stripHtmlTags } from '../../lib/wpSanitizer';
import { validateExternalWordPressUrl } from '../../server/urlSafety';
import type {
  WPAcfValidationIssue,
  WPConnectionDiagnosticsReport,
  WPEndpointDiagnosticResult,
  WPInfinityFreeDetection,
  WPRawChurchEvent,
  WPRawChurchMinistry,
  WPRawChurchPdf,
  WPRawChurchVideo,
  WPRawPageSummary,
  WPRawParishSettings,
  WPRawPostSummary,
  WPTestEndpointKey,
} from './types';

function assertServerRuntime(): void {
  if (typeof window !== 'undefined') {
    throw new Error(
      'WordPress diagnostic client must only execute on the server.'
    );
  }
}

export interface WordPressTestTargetConfig {
  wpApiBaseUrl: string | null;
  settingsUrl: string | null;
  targetOrigin: string | null;
  configError?: string;
}

/**
 * Reads WORDPRESS_TEST_API_URL (and optional WORDPRESS_TEST_SETTINGS_URL) strictly on the server.
 * Intentionally ignores WORDPRESS_API_URL so live/seed site behavior stays untouched.
 */
export function getWordPressTestTargetConfig(): WordPressTestTargetConfig {
  assertServerRuntime();

  const rawApiUrl = process.env.WORDPRESS_TEST_API_URL;
  const validatedApiBase = validateExternalWordPressUrl(rawApiUrl);

  if (!validatedApiBase) {
    return {
      wpApiBaseUrl: null,
      settingsUrl: null,
      targetOrigin: null,
      configError: rawApiUrl?.trim()
        ? 'WORDPRESS_TEST_API_URL is invalid, uses a placeholder domain, or points to a blocked private host.'
        : 'WORDPRESS_TEST_API_URL is not configured.',
    };
  }

  let settingsUrl: string | null = null;
  const rawSettingsOverride = process.env.WORDPRESS_TEST_SETTINGS_URL;
  if (rawSettingsOverride?.trim()) {
    settingsUrl = validateExternalWordPressUrl(rawSettingsOverride);
  } else {
    const derivedRoot = validatedApiBase.replace(/\/wp\/v2\/?$/, '');
    settingsUrl = `${derivedRoot}/parish/v1/settings`;
  }

  const targetOrigin = new URL(validatedApiBase).origin;

  return {
    wpApiBaseUrl: validatedApiBase,
    settingsUrl,
    targetOrigin,
  };
}

/**
 * Detects InfinityFree (*.kesug.com / *.epizy.com) anti-bot JavaScript cookie interstitials
 * and HTML responses returned in place of WordPress JSON.
 */
export function detectInfinityFreeChallenge(
  contentType: string | null,
  bodyText: string
): WPInfinityFreeDetection {
  const indicators: string[] = [];
  const lowerType = (contentType ?? '').toLowerCase();
  const sample = bodyText.slice(0, 4096);
  const lowerBody = sample.toLowerCase();

  if (lowerType.includes('text/html')) {
    indicators.push('Content-Type is text/html instead of application/json');
  }
  if (/aes\.js/i.test(sample)) {
    indicators.push('Detected InfinityFree aes.js anti-bot script');
  }
  if (/__test\s*=/.test(sample)) {
    indicators.push('Detected __test anti-bot verification cookie script');
  }
  if (/slowaes\.decrypt|toNumbers\s*\(/i.test(sample)) {
    indicators.push('Detected InfinityFree slowAES browser challenge routine');
  }
  if (lowerBody.includes('this site requires javascript to work')) {
    indicators.push('Detected JavaScript-required interstitial notice');
  }
  if (lowerBody.includes('<html') && !lowerType.includes('json')) {
    indicators.push('Received HTML document wrapper instead of REST JSON');
  }

  return {
    detected: indicators.length > 0,
    indicators,
  };
}

function validateSettingsPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  sampleTitles: string[];
} {
  const issues: WPAcfValidationIssue[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON object from /parish/v1/settings.',
        },
      ],
      sampleTitles: [],
    };
  }

  const record = raw as Partial<WPRawParishSettings>;
  const requiredFields: Array<keyof WPRawParishSettings> = [
    'church_name',
    'phone',
    'email',
    'address_line_1',
  ];

  for (const field of requiredFields) {
    const val = record[field];
    if (typeof val !== 'string' || !val.trim()) {
      issues.push({
        itemId: null,
        field,
        severity: 'warning',
        message: `Settings field "${field}" is missing or empty.`,
      });
    }
  }

  if (!record.coordinates || typeof record.coordinates.lat !== 'number') {
    issues.push({
      itemId: null,
      field: 'coordinates',
      severity: 'warning',
      message: 'Settings field "coordinates" is missing; active site would retain seed map coordinates.',
    });
  }

  if (!Array.isArray(record.worship_schedule) || record.worship_schedule.length === 0) {
    issues.push({
      itemId: null,
      field: 'worship_schedule',
      severity: 'warning',
      message: 'Settings field "worship_schedule" is missing or empty.',
    });
  }

  return {
    valid: typeof record.church_name === 'string' && record.church_name.trim().length > 0,
    issues,
    sampleTitles: typeof record.church_name === 'string' ? [record.church_name] : [],
  };
}

function validateVideosPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  itemCount: number | null;
  sampleTitles: string[];
} {
  if (!Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON array from /church_video.',
        },
      ],
      itemCount: null,
      sampleTitles: [],
    };
  }

  const issues: WPAcfValidationIssue[] = [];
  const sampleTitles: string[] = [];

  for (const entry of raw as WPRawChurchVideo[]) {
    const title = stripHtmlTags(entry.title?.rendered ?? '') || `(ID ${entry.id})`;
    if (sampleTitles.length < 3) sampleTitles.push(title);

    if (!entry.acf || typeof entry.acf !== 'object') {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf',
        severity: 'error',
        message: 'Missing "acf" object. Ensure ACF "Show in REST API" is enabled.',
      });
      continue;
    }

    const ytUrl = typeof entry.acf.youtube_url === 'string' ? entry.acf.youtube_url : '';
    if (!ytUrl || !extractYouTubeId(ytUrl)) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.youtube_url',
        severity: 'error',
        message: 'Missing or invalid YouTube URL in acf.youtube_url.',
      });
    }
    if (!entry.acf.speaker) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.speaker',
        severity: 'warning',
        message: 'acf.speaker is empty.',
      });
    }
  }

  return { valid: true, issues, itemCount: raw.length, sampleTitles };
}

function validatePdfsPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  itemCount: number | null;
  sampleTitles: string[];
} {
  if (!Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON array from /church_pdf.',
        },
      ],
      itemCount: null,
      sampleTitles: [],
    };
  }

  const issues: WPAcfValidationIssue[] = [];
  const sampleTitles: string[] = [];

  for (const entry of raw as WPRawChurchPdf[]) {
    const title = stripHtmlTags(entry.title?.rendered ?? '') || `(ID ${entry.id})`;
    if (sampleTitles.length < 3) sampleTitles.push(title);

    if (!entry.acf || typeof entry.acf !== 'object') {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf',
        severity: 'error',
        message: 'Missing "acf" object. Ensure ACF "Show in REST API" is enabled.',
      });
      continue;
    }

    const pdfUrl = entry.acf.pdf_url;
    if (typeof pdfUrl !== 'string') {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.pdf_url',
        severity: 'error',
        message:
          'acf.pdf_url must be a URL string (if using ACF File field, set Return Format to "File URL").',
      });
    } else if (!isSafeUrl(pdfUrl)) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.pdf_url',
        severity: 'error',
        message: 'acf.pdf_url failed URL safety check.',
      });
    }
  }

  return { valid: true, issues, itemCount: raw.length, sampleTitles };
}

function validateEventsPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  itemCount: number | null;
  sampleTitles: string[];
} {
  if (!Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON array from /church_event.',
        },
      ],
      itemCount: null,
      sampleTitles: [],
    };
  }

  const issues: WPAcfValidationIssue[] = [];
  const sampleTitles: string[] = [];

  for (const entry of raw as WPRawChurchEvent[]) {
    const title = stripHtmlTags(entry.title?.rendered ?? '') || `(ID ${entry.id})`;
    if (sampleTitles.length < 3) sampleTitles.push(title);

    if (!entry.acf || typeof entry.acf !== 'object') {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf',
        severity: 'error',
        message: 'Missing "acf" object. Ensure ACF "Show in REST API" is enabled.',
      });
      continue;
    }

    if (!entry.acf.event_date) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.event_date',
        severity: 'warning',
        message: 'acf.event_date is empty.',
      });
    }
    if (!entry.acf.location) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.location',
        severity: 'warning',
        message: 'acf.location is empty.',
      });
    }
  }

  return { valid: true, issues, itemCount: raw.length, sampleTitles };
}

function validateMinistriesPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  itemCount: number | null;
  sampleTitles: string[];
} {
  if (!Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON array from /church_ministry.',
        },
      ],
      itemCount: null,
      sampleTitles: [],
    };
  }

  const issues: WPAcfValidationIssue[] = [];
  const sampleTitles: string[] = [];

  for (const entry of raw as WPRawChurchMinistry[]) {
    const title = stripHtmlTags(entry.title?.rendered ?? '') || `(ID ${entry.id})`;
    if (sampleTitles.length < 3) sampleTitles.push(title);

    if (!entry.acf || typeof entry.acf !== 'object') {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf',
        severity: 'error',
        message: 'Missing "acf" object. Ensure ACF "Show in REST API" is enabled.',
      });
      continue;
    }

    if (!entry.acf.meeting_schedule) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.meeting_schedule',
        severity: 'warning',
        message: 'acf.meeting_schedule is empty.',
      });
    }
    if (!entry.acf.leader_name) {
      issues.push({
        itemId: entry.id ?? null,
        slug: entry.slug,
        field: 'acf.leader_name',
        severity: 'warning',
        message: 'acf.leader_name is empty.',
      });
    }
  }

  return { valid: true, issues, itemCount: raw.length, sampleTitles };
}

function validatePagesPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  itemCount: number | null;
  sampleTitles: string[];
} {
  if (!Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON array from /pages.',
        },
      ],
      itemCount: null,
      sampleTitles: [],
    };
  }

  const pages = raw as WPRawPageSummary[];
  const slugs = new Set(pages.map((p) => p.slug));
  const issues: WPAcfValidationIssue[] = [];
  for (const requiredSlug of ['home', 'about-us', 'church-history']) {
    if (!slugs.has(requiredSlug)) {
      issues.push({
        itemId: null,
        slug: requiredSlug,
        field: 'slug',
        severity: 'warning',
        message: `Expected WordPress Page slug "${requiredSlug}" was not found in top 20 pages.`,
      });
    }
  }

  return {
    valid: true,
    issues,
    itemCount: pages.length,
    sampleTitles: pages.slice(0, 3).map((p) => stripHtmlTags(p.title?.rendered ?? '') || p.slug),
  };
}

function validatePostsPayload(raw: unknown): {
  valid: boolean;
  issues: WPAcfValidationIssue[];
  itemCount: number | null;
  sampleTitles: string[];
} {
  if (!Array.isArray(raw)) {
    return {
      valid: false,
      issues: [
        {
          itemId: null,
          field: 'root',
          severity: 'error',
          message: 'Expected a JSON array from /posts.',
        },
      ],
      itemCount: null,
      sampleTitles: [],
    };
  }

  const posts = raw as WPRawPostSummary[];
  return {
    valid: true,
    issues: [],
    itemCount: posts.length,
    sampleTitles: posts.slice(0, 3).map((p) => stripHtmlTags(p.title?.rendered ?? '') || p.slug),
  };
}

async function probeEndpoint<T>(
  key: WPTestEndpointKey,
  label: string,
  endpointUrl: string,
  timeoutMs = 10000,
  fetchImpl: typeof fetch = fetch
): Promise<{
  httpStatus: number | null;
  contentType: string | null;
  latencyMs: number;
  infinityFreeChallenge: WPInfinityFreeDetection;
  parsedJson?: T;
  error?: string;
}> {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpointUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'StMarysParish-NextJS-Diagnostic/1.0',
      },
      signal: controller.signal,
    });

    const latencyMs = Date.now() - startedAt;
    const contentType = response.headers.get('content-type');
    const bodyText = await response.text();
    const infinityFreeChallenge = detectInfinityFreeChallenge(contentType, bodyText);

    if (infinityFreeChallenge.detected) {
      return {
        httpStatus: response.status,
        contentType,
        latencyMs,
        infinityFreeChallenge,
        error: `Blocked by InfinityFree anti-bot challenge or HTML response on ${label}.`,
      };
    }

    if (!response.ok) {
      return {
        httpStatus: response.status,
        contentType,
        latencyMs,
        infinityFreeChallenge,
        error: `HTTP ${response.status} returned by ${label}.`,
      };
    }

    try {
      const parsedJson = JSON.parse(bodyText) as T;
      return {
        httpStatus: response.status,
        contentType,
        latencyMs,
        infinityFreeChallenge,
        parsedJson,
      };
    } catch {
      return {
        httpStatus: response.status,
        contentType,
        latencyMs,
        infinityFreeChallenge,
        error: `Response from ${label} was not valid JSON.`,
      };
    }
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? `Request to ${label} timed out after ${timeoutMs}ms.`
        : err instanceof Error
          ? err.message
          : `Network error fetching ${label}.`;

    return {
      httpStatus: null,
      contentType: null,
      latencyMs,
      infinityFreeChallenge: { detected: false, indicators: [] },
      error: message,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchTestChurchSettings(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawParishSettings>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.settingsUrl) {
    return {
      key: 'settings',
      label: 'Parish Settings (/parish/v1/settings)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError ?? 'Test settings URL is unavailable.',
    };
  }

  const res = await probeEndpoint<WPRawParishSettings>(
    'settings',
    'Parish Settings',
    cfg.settingsUrl,
    10000,
    fetchImpl
  );
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'settings',
      label: 'Parish Settings (/parish/v1/settings)',
      endpointUrl: cfg.settingsUrl,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validateSettingsPayload(res.parsedJson);
  return {
    key: 'settings',
    label: 'Parish Settings (/parish/v1/settings)',
    endpointUrl: cfg.settingsUrl,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.valid ? 1 : 0,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Settings JSON missing required church_name field.',
  };
}

export async function fetchTestChurchVideos(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawChurchVideo[]>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      key: 'church_video',
      label: 'YouTube Videos (/church_video)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError,
    };
  }

  const url = `${cfg.wpApiBaseUrl}/church_video?per_page=10`;
  const res = await probeEndpoint<WPRawChurchVideo[]>(
    'church_video',
    'YouTube Videos',
    url,
    10000,
    fetchImpl
  );
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'church_video',
      label: 'YouTube Videos (/church_video)',
      endpointUrl: url,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validateVideosPayload(res.parsedJson);
  return {
    key: 'church_video',
    label: 'YouTube Videos (/church_video)',
    endpointUrl: url,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.itemCount,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Unexpected payload shape for /church_video.',
  };
}

export async function fetchTestChurchPdfs(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawChurchPdf[]>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      key: 'church_pdf',
      label: 'PDF Publications (/church_pdf)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError,
    };
  }

  const url = `${cfg.wpApiBaseUrl}/church_pdf?per_page=10`;
  const res = await probeEndpoint<WPRawChurchPdf[]>(
    'church_pdf',
    'PDF Publications',
    url,
    10000,
    fetchImpl
  );
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'church_pdf',
      label: 'PDF Publications (/church_pdf)',
      endpointUrl: url,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validatePdfsPayload(res.parsedJson);
  return {
    key: 'church_pdf',
    label: 'PDF Publications (/church_pdf)',
    endpointUrl: url,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.itemCount,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Unexpected payload shape for /church_pdf.',
  };
}

export async function fetchTestChurchEvents(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawChurchEvent[]>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      key: 'church_event',
      label: 'Parish Events (/church_event)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError,
    };
  }

  const url = `${cfg.wpApiBaseUrl}/church_event?per_page=10`;
  const res = await probeEndpoint<WPRawChurchEvent[]>(
    'church_event',
    'Parish Events',
    url,
    10000,
    fetchImpl
  );
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'church_event',
      label: 'Parish Events (/church_event)',
      endpointUrl: url,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validateEventsPayload(res.parsedJson);
  return {
    key: 'church_event',
    label: 'Parish Events (/church_event)',
    endpointUrl: url,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.itemCount,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Unexpected payload shape for /church_event.',
  };
}

export async function fetchTestChurchMinistries(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawChurchMinistry[]>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      key: 'church_ministry',
      label: 'Ministries (/church_ministry)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError,
    };
  }

  const url = `${cfg.wpApiBaseUrl}/church_ministry?per_page=10`;
  const res = await probeEndpoint<WPRawChurchMinistry[]>(
    'church_ministry',
    'Ministries',
    url,
    10000,
    fetchImpl
  );
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'church_ministry',
      label: 'Ministries (/church_ministry)',
      endpointUrl: url,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validateMinistriesPayload(res.parsedJson);
  return {
    key: 'church_ministry',
    label: 'Ministries (/church_ministry)',
    endpointUrl: url,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.itemCount,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Unexpected payload shape for /church_ministry.',
  };
}

export async function fetchTestPages(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawPageSummary[]>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      key: 'pages',
      label: 'WordPress Pages (/pages)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError,
    };
  }

  const url = `${cfg.wpApiBaseUrl}/pages?per_page=20`;
  const res = await probeEndpoint<WPRawPageSummary[]>('pages', 'Pages', url, 10000, fetchImpl);
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'pages',
      label: 'WordPress Pages (/pages)',
      endpointUrl: url,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validatePagesPayload(res.parsedJson);
  return {
    key: 'pages',
    label: 'WordPress Pages (/pages)',
    endpointUrl: url,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.itemCount,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Unexpected payload shape for /pages.',
  };
}

export async function fetchTestPosts(
  fetchImpl: typeof fetch = fetch
): Promise<WPEndpointDiagnosticResult<WPRawPostSummary[]>> {
  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      key: 'posts',
      label: 'News Posts (/posts)',
      endpointUrl: '',
      ok: false,
      httpStatus: null,
      contentType: null,
      latencyMs: 0,
      infinityFreeChallenge: { detected: false, indicators: [] },
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: cfg.configError,
    };
  }

  const url = `${cfg.wpApiBaseUrl}/posts?per_page=10`;
  const res = await probeEndpoint<WPRawPostSummary[]>('posts', 'Posts', url, 10000, fetchImpl);
  if (res.error || res.parsedJson === undefined) {
    return {
      key: 'posts',
      label: 'News Posts (/posts)',
      endpointUrl: url,
      ok: false,
      httpStatus: res.httpStatus,
      contentType: res.contentType,
      latencyMs: res.latencyMs,
      infinityFreeChallenge: res.infinityFreeChallenge,
      itemCount: null,
      acfIssues: [],
      sampleTitles: [],
      error: res.error,
    };
  }

  const validation = validatePostsPayload(res.parsedJson);
  return {
    key: 'posts',
    label: 'News Posts (/posts)',
    endpointUrl: url,
    ok: validation.valid,
    httpStatus: res.httpStatus,
    contentType: res.contentType,
    latencyMs: res.latencyMs,
    infinityFreeChallenge: res.infinityFreeChallenge,
    itemCount: validation.itemCount,
    acfIssues: validation.issues,
    sampleTitles: validation.sampleTitles,
    rawData: res.parsedJson,
    error: validation.valid ? undefined : 'Unexpected payload shape for /posts.',
  };
}

const DEFAULT_ENDPOINTS: WPTestEndpointKey[] = [
  'settings',
  'church_video',
  'church_pdf',
  'church_event',
  'church_ministry',
  'pages',
  'posts',
];

export async function runWordPressConnectivityDiagnostics(
  selectedEndpoints: WPTestEndpointKey[] = DEFAULT_ENDPOINTS,
  fetchImpl: typeof fetch = fetch
): Promise<WPConnectionDiagnosticsReport> {
  assertServerRuntime();

  const cfg = getWordPressTestTargetConfig();
  if (!cfg.wpApiBaseUrl) {
    return {
      testedAt: new Date().toISOString(),
      configured: false,
      targetOrigin: null,
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        infinityFreeBlocked: 0,
        acfWarnings: 0,
        acfErrors: 0,
      },
      endpoints: [],
    };
  }

  const runnerMap: Record<
    WPTestEndpointKey,
    () => Promise<WPEndpointDiagnosticResult<unknown>>
  > = {
    settings: () => fetchTestChurchSettings(fetchImpl),
    church_video: () => fetchTestChurchVideos(fetchImpl),
    church_pdf: () => fetchTestChurchPdfs(fetchImpl),
    church_event: () => fetchTestChurchEvents(fetchImpl),
    church_ministry: () => fetchTestChurchMinistries(fetchImpl),
    pages: () => fetchTestPages(fetchImpl),
    posts: () => fetchTestPosts(fetchImpl),
  };

  const results = await Promise.all(
    selectedEndpoints.map((key) => runnerMap[key]())
  );

  const sanitized = results.map(({ rawData: _raw, ...rest }) => rest);

  let passed = 0;
  let failed = 0;
  let infinityFreeBlocked = 0;
  let acfWarnings = 0;
  let acfErrors = 0;

  for (const item of sanitized) {
    if (item.ok) passed += 1;
    else failed += 1;
    if (item.infinityFreeChallenge.detected) infinityFreeBlocked += 1;
    for (const issue of item.acfIssues) {
      if (issue.severity === 'error') acfErrors += 1;
      else acfWarnings += 1;
    }
  }

  return {
    testedAt: new Date().toISOString(),
    configured: true,
    targetOrigin: cfg.targetOrigin,
    summary: {
      total: sanitized.length,
      passed,
      failed,
      infinityFreeBlocked,
      acfWarnings,
      acfErrors,
    },
    endpoints: sanitized,
  };
}
