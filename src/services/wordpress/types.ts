/**
 * Isolated TypeScript response interfaces and diagnostic report models
 * for safe, non-intrusive testing against a WordPress Headless CMS.
 *
 * This module is intentionally decoupled from active website pages/components.
 */

export interface WPRenderedText {
  rendered: string;
  protected?: boolean;
}

export interface WPRawParishSettings {
  church_name: string;
  founded_year?: number;
  motto?: string;
  welcome_headline?: string;
  welcome_message?: string;
  intro_summary?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  phone?: string;
  email?: string;
  office_hours?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  social_links?: {
    youtube?: string;
    facebook?: string;
    instagram?: string;
    podcast?: string;
  };
  worship_schedule?: Array<{
    day: string;
    time: string;
    serviceName: string;
    notes?: string;
  }>;
}

export interface WPRawChurchVideo {
  id: number;
  slug: string;
  date?: string;
  modified?: string;
  title?: WPRenderedText;
  excerpt?: WPRenderedText;
  acf?: {
    youtube_url?: string;
    speaker?: string;
    series?: string;
    recorded_date?: string;
    duration?: string;
    scripture_reference?: string;
    featured?: boolean;
  };
}

export interface WPRawChurchPdf {
  id: number;
  slug: string;
  date?: string;
  modified?: string;
  title?: WPRenderedText;
  excerpt?: WPRenderedText;
  acf?: {
    pdf_url?: unknown;
    category?: string;
    file_size?: string;
    page_count?: number;
    published_date?: string;
    issue_number?: string;
    summary_sections?: string[];
  };
}

export interface WPRawChurchEvent {
  id: number;
  slug: string;
  date?: string;
  modified?: string;
  title?: WPRenderedText;
  excerpt?: WPRenderedText;
  acf?: {
    event_date?: string;
    event_time?: string;
    location?: string;
    liturgical_season?: string;
    contact_email?: string;
  };
}

export interface WPRawChurchMinistry {
  id: number;
  slug: string;
  date?: string;
  modified?: string;
  title?: WPRenderedText;
  excerpt?: WPRenderedText;
  content?: WPRenderedText;
  acf?: {
    category?: string;
    meeting_schedule?: string;
    location?: string;
    leader_name?: string;
    leader_email?: string;
    featured_image_url?: string;
  };
}

export interface WPRawPageSummary {
  id: number;
  slug: string;
  title?: WPRenderedText;
  acf?: Record<string, unknown>;
}

export interface WPRawPostSummary {
  id: number;
  slug: string;
  date?: string;
  title?: WPRenderedText;
  categories?: number[];
  acf?: Record<string, unknown>;
}

export type WPTestEndpointKey =
  | 'settings'
  | 'church_video'
  | 'church_pdf'
  | 'church_event'
  | 'church_ministry'
  | 'pages'
  | 'posts';

export interface WPInfinityFreeDetection {
  detected: boolean;
  indicators: string[];
}

export interface WPAcfValidationIssue {
  itemId: number | string | null;
  slug?: string;
  field: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface WPEndpointDiagnosticResult<T = unknown> {
  key: WPTestEndpointKey;
  label: string;
  endpointUrl: string;
  ok: boolean;
  httpStatus: number | null;
  contentType: string | null;
  latencyMs: number;
  infinityFreeChallenge: WPInfinityFreeDetection;
  itemCount: number | null;
  acfIssues: WPAcfValidationIssue[];
  sampleTitles: string[];
  error?: string;
  rawData?: T;
}

export interface WPConnectionDiagnosticsReport {
  testedAt: string;
  configured: boolean;
  targetOrigin: string | null;
  summary: {
    total: number;
    passed: number;
    failed: number;
    infinityFreeBlocked: number;
    acfWarnings: number;
    acfErrors: number;
  };
  endpoints: Array<Omit<WPEndpointDiagnosticResult, 'rawData'>>;
}
