/**
 * Pure TypeScript WordPress HTML sanitizer, AST parser, YouTube URL validator,
 * and formatting utilities. Never relies on innerHTML or dangerouslySetInnerHTML.
 */

export type InlineSegment =
  | { type: 'text'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'em'; text: string }
  | { type: 'link'; text: string; href: string };

export type SafeContentBlock =
  | { type: 'heading'; level: 2 | 3 | 4; text: string }
  | { type: 'paragraph'; segments: InlineSegment[] }
  | { type: 'blockquote'; text: string }
  | { type: 'list'; ordered: boolean; items: InlineSegment[][] };

const NAMED_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#039;': "'",
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
  '&#8217;': '’',
  '&#8216;': '‘',
  '&#8220;': '“',
  '&#8221;': '”',
  '&#8211;': '–',
  '&#8212;': '—',
  '&#038;': '&',
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);/g, (entity) => {
      if (NAMED_ENTITIES[entity] !== undefined) {
        return NAMED_ENTITIES[entity];
      }
      if (entity.startsWith('&#x') || entity.startsWith('&#X')) {
        const code = Number.parseInt(entity.slice(3, -1), 16);
        return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
      }
      if (entity.startsWith('&#')) {
        const code = Number.parseInt(entity.slice(2, -1), 10);
        return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
      }
      return entity;
    });
}

export function stripDangerousTags(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|textarea|button)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|link|meta|base)\b[^>]*\/?>/gi, '');
}

export function stripHtmlTags(html: string): string {
  if (!html) return '';
  const withoutScripts = stripDangerousTags(html);
  const plain = withoutScripts.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return decodeHtmlEntities(plain);
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    );
  } catch {
    return false;
  }
}

export function parseInlineSegments(fragment: string): InlineSegment[] {
  const cleaned = stripDangerousTags(fragment);
  const segments: InlineSegment[] = [];
  const tokenRegex =
    /<(strong|b|em|i)\b[^>]*>([\s\S]*?)<\/\1>|<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      const rawText = stripHtmlTags(cleaned.slice(lastIndex, match.index));
      if (rawText) {
        segments.push({ type: 'text', text: rawText });
      }
    }

    if (match[1]) {
      const tag = match[1].toLowerCase();
      const innerText = stripHtmlTags(match[2] ?? '');
      if (innerText) {
        segments.push({
          type: tag === 'strong' || tag === 'b' ? 'strong' : 'em',
          text: innerText,
        });
      }
    } else {
      const rawHref = decodeHtmlEntities(match[3] ?? match[4] ?? '').trim();
      const linkText = stripHtmlTags(match[5] ?? '');
      if (linkText) {
        if (isSafeUrl(rawHref)) {
          segments.push({ type: 'link', text: linkText, href: rawHref });
        } else {
          segments.push({ type: 'text', text: linkText });
        }
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    const trailing = stripHtmlTags(cleaned.slice(lastIndex));
    if (trailing) {
      segments.push({ type: 'text', text: trailing });
    }
  }

  return segments;
}

export function parseWordPressBlocks(html: string): SafeContentBlock[] {
  if (!html) return [];
  const cleaned = stripDangerousTags(html);
  const blocks: SafeContentBlock[] = [];
  const blockRegex =
    /<(h2|h3|h4|p|blockquote|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(cleaned)) !== null) {
    const tag = match[1].toLowerCase();
    const inner = match[2] ?? '';

    if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const text = stripHtmlTags(inner);
      if (text) {
        const level = tag === 'h2' ? 2 : tag === 'h3' ? 3 : 4;
        blocks.push({ type: 'heading', level, text });
      }
    } else if (tag === 'blockquote') {
      const text = stripHtmlTags(inner);
      if (text) {
        blocks.push({ type: 'blockquote', text });
      }
    } else if (tag === 'ul' || tag === 'ol') {
      const items: InlineSegment[][] = [];
      const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
      let liMatch: RegExpExecArray | null;
      while ((liMatch = liRegex.exec(inner)) !== null) {
        const segments = parseInlineSegments(liMatch[1] ?? '');
        if (segments.length > 0) {
          items.push(segments);
        }
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', ordered: tag === 'ol', items });
      }
    } else {
      const segments = parseInlineSegments(inner);
      if (segments.length > 0) {
        blocks.push({ type: 'paragraph', segments });
      }
    }
  }

  if (blocks.length === 0) {
    const fallback = stripHtmlTags(cleaned);
    if (fallback) {
      blocks.push({ type: 'paragraph', segments: [{ type: 'text', text: fallback }] });
    }
  }

  return blocks;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (hostname === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_REGEX.test(id) ? id : null;
    }

    if (
      hostname === 'youtube.com' ||
      hostname === 'm.youtube.com' ||
      hostname === 'youtube-nocookie.com'
    ) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYouTubeEmbedUrl(
  videoId: string,
  options?: { autoplay?: boolean }
): string | null {
  if (!YOUTUBE_ID_REGEX.test(videoId)) return null;
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
  });
  if (options?.autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export function formatParishDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function estimateReadMinutes(htmlOrText: string): number {
  const plain = stripHtmlTags(htmlOrText);
  if (!plain) return 1;
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}
