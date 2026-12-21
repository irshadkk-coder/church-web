/**
 * WordPress REST API v2 raw contracts & normalized application types
 * for St. Mary's Historic Parish Headless CMS integration.
 */

export interface WPRenderedField {
  rendered: string;
  protected?: boolean;
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface WPPage {
  id: number;
  slug: string;
  date: string;
  modified: string;
  title: WPRenderedField;
  content: WPRenderedField;
  excerpt: WPRenderedField;
  acf?: {
    subtitle?: string;
    hero_quote?: string;
    hero_quote_source?: string;
    featured_image_url?: string;
    featured_image_caption?: string;
    historical_milestones?: HistoricalMilestone[];
    clergy_leadership?: ClergyMember[];
    worship_schedule?: ServiceTime[];
    core_beliefs?: BeliefPillar[];
  };
}

export interface WPPost {
  id: number;
  slug: string;
  date: string;
  modified: string;
  title: WPRenderedField;
  excerpt: WPRenderedField;
  content: WPRenderedField;
  categories: number[];
  acf?: {
    author_name?: string;
    author_role?: string;
    featured_image_url?: string;
    featured_image_caption?: string;
    is_pinned_announcement?: boolean;
    event_reference_date?: string;
  };
}

/** Custom Post Type: `church_video` (requires show_in_rest => true in WordPress) */
export interface WPVideoCPT {
  id: number;
  slug: string;
  date: string;
  title: WPRenderedField;
  excerpt?: WPRenderedField;
  acf?: {
    youtube_url?: string;
    video_description?: string;
    speaker?: string;
    series?: string;
    recorded_date?: string;
    duration?: string;
    scripture_reference?: string;
    featured?: boolean;
  };
  meta?: {
    youtube_url?: string;
    video_description?: string;
    speaker?: string;
    series?: string;
    recorded_date?: string;
    duration?: string;
    scripture_reference?: string;
    featured?: boolean;
  };
}

/** Custom Post Type: `church_pdf` (requires show_in_rest => true in WordPress) */
export interface WPPdfCPT {
  id: number;
  slug: string;
  date: string;
  title: WPRenderedField;
  excerpt?: WPRenderedField;
  acf?: {
    pdf_url?: string;
    pdf_description?: string;
    category?: string;
    file_size?: string;
    page_count?: number;
    published_date?: string;
    issue_number?: string;
    summary_sections?: string[];
  };
  meta?: {
    pdf_url?: string;
    pdf_description?: string;
    category?: string;
    file_size?: string;
    page_count?: number;
    published_date?: string;
    issue_number?: string;
    summary_sections?: string[];
  };
}

/** Custom Post Type: `church_event` (requires show_in_rest => true in WordPress) */
export interface WPEventCPT {
  id: number;
  slug: string;
  date: string;
  title: WPRenderedField;
  excerpt?: WPRenderedField;
  acf?: {
    event_date?: string;
    event_time?: string;
    location?: string;
    liturgical_season?: string;
    contact_email?: string;
  };
  meta?: {
    event_date?: string;
    event_time?: string;
    location?: string;
    liturgical_season?: string;
    contact_email?: string;
  };
}

/** Custom Post Type: `church_ministry` (requires show_in_rest => true in WordPress) */
export interface WPMinistryCPT {
  id: number;
  slug: string;
  title: WPRenderedField;
  excerpt?: WPRenderedField;
  content?: WPRenderedField;
  acf?: {
    category?: string;
    meeting_schedule?: string;
    location?: string;
    leader_name?: string;
    leader_email?: string;
    featured_image_url?: string;
  };
  meta?: {
    category?: string;
    meeting_schedule?: string;
    location?: string;
    leader_name?: string;
    leader_email?: string;
    featured_image_url?: string;
  };
}

export interface HistoricalMilestone {
  year: string;
  era: string;
  title: string;
  description: string;
  archivalNote?: string;
}

export interface ClergyMember {
  name: string;
  role: string;
  tenure: string;
  bio: string;
}

export interface ServiceTime {
  day: string;
  time: string;
  serviceName: string;
  notes: string;
}

export interface BeliefPillar {
  numeral: string;
  title: string;
  description: string;
}

export interface WPChurchSettings {
  church_name: string;
  founded_year: number;
  motto: string;
  welcome_headline: string;
  welcome_message: string;
  intro_summary: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string;
  email: string;
  office_hours: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  social_links: {
    youtube: string;
    facebook: string;
    instagram: string;
    podcast: string;
  };
  worship_schedule: ServiceTime[];
}

export interface NewsArticle {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  publishedAt: string;
  modifiedAt: string;
  categories: WPCategory[];
  authorName: string;
  authorRole: string;
  featuredImageUrl?: string;
  featuredImageCaption?: string;
  isPinnedAnnouncement: boolean;
  readMinutes: number;
}

export interface ChurchVideo {
  id: number;
  slug: string;
  title: string;
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  speaker: string;
  series: string;
  recordedDate: string;
  duration: string;
  scriptureReference?: string;
  featured: boolean;
}

export interface ChurchPdf {
  id: number;
  slug: string;
  title: string;
  description: string;
  pdfUrl: string;
  category: string;
  fileSize: string;
  pageCount: number;
  publishedDate: string;
  issueNumber?: string;
  summarySections: string[];
}

export interface ChurchEvent {
  id: number;
  slug: string;
  title: string;
  summary: string;
  eventDate: string;
  eventTime: string;
  location: string;
  liturgicalSeason?: string;
  contactEmail?: string;
}

export interface ChurchMinistry {
  id: number;
  slug: string;
  title: string;
  summary: string;
  contentHtml: string;
  category: string;
  meetingSchedule: string;
  location: string;
  leaderName: string;
  leaderEmail: string;
  featuredImageUrl?: string;
}

export interface ChurchPage {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  contentHtml: string;
  modifiedAt: string;
  heroQuote?: string;
  heroQuoteSource?: string;
  featuredImageUrl?: string;
  featuredImageCaption?: string;
  historicalMilestones: HistoricalMilestone[];
  clergyLeadership: ClergyMember[];
  worshipSchedule: ServiceTime[];
  coreBeliefs: BeliefPillar[];
}

export type IsrCacheStatus = 'HIT' | 'STALE' | 'MISS';

export interface IsrResponseMeta {
  cacheStatus: IsrCacheStatus;
  generatedAt: string;
  revalidateSeconds: number;
  ageSeconds: number;
  source: 'external-wordpress' | 'local-wordpress-demo';
  wordpressEndpoint: string;
}

export interface IsrEnvelope<T> {
  data: T;
  meta: IsrResponseMeta;
}

export interface HomePagePayload {
  settings: WPChurchSettings;
  homePage: ChurchPage;
  latestNews: NewsArticle[];
  upcomingEvents: ChurchEvent[];
  ministries: ChurchMinistry[];
  featuredVideos: ChurchVideo[];
  latestPdfs: ChurchPdf[];
}
