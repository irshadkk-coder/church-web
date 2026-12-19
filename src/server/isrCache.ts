import crypto from 'node:crypto';
import type { IsrEnvelope, IsrResponseMeta } from '../types/wordpress';

export interface IsrCacheEntry<T> {
  key: string;
  data: T;
  tags: string[];
  paths: string[];
  generatedAtMs: number;
  revalidateSeconds: number;
  source: 'external-wordpress' | 'local-wordpress-demo';
  wordpressEndpoint: string;
}

export interface IsrFetchOptions {
  revalidateSeconds: number;
  tags: string[];
  paths: string[];
  source: 'external-wordpress' | 'local-wordpress-demo';
  wordpressEndpoint: string;
}

export interface RevalidationResult {
  revalidated: boolean;
  purgedKeys: string[];
  timestamp: string;
}

/**
 * Incremental Static Regeneration (ISR) cache with:
 * - Configurable per-route TTL revalidation intervals
 * - Stale-While-Revalidate (SWR) background regeneration
 * - In-flight request coalescing (prevents duplicate WordPress API bursts)
 * - Tag & path-based on-demand revalidation
 */
export class IsrCacheEngine {
  private readonly store = new Map<string, IsrCacheEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly nowFn: () => number;

  constructor(nowFn: () => number = () => Date.now()) {
    this.nowFn = nowFn;
  }

  async getOrFetch<T>(
    key: string,
    options: IsrFetchOptions,
    fetcher: () => Promise<T>
  ): Promise<IsrEnvelope<T>> {
    const now = this.nowFn();
    const existing = this.store.get(key) as IsrCacheEntry<T> | undefined;

    if (existing) {
      const ageSeconds = Math.max(0, Math.floor((now - existing.generatedAtMs) / 1000));
      const isFresh = ageSeconds < existing.revalidateSeconds;

      if (isFresh) {
        return {
          data: existing.data,
          meta: this.buildMeta('HIT', existing, ageSeconds),
        };
      }

      // Stale-While-Revalidate: serve cached snapshot immediately & refresh once in background
      this.refreshInBackground(key, options, fetcher);
      return {
        data: existing.data,
        meta: this.buildMeta('STALE', existing, ageSeconds),
      };
    }

    const data = await this.coalescedFetch(key, options, fetcher);
    const freshEntry = this.store.get(key) as IsrCacheEntry<T>;
    return {
      data,
      meta: this.buildMeta('MISS', freshEntry, 0),
    };
  }

  private coalescedFetch<T>(
    key: string,
    options: IsrFetchOptions,
    fetcher: () => Promise<T>
  ): Promise<T> {
    const active = this.inFlight.get(key) as Promise<T> | undefined;
    if (active) {
      return active;
    }

    const promise = fetcher()
      .then((data) => {
        this.store.set(key, {
          key,
          data,
          tags: options.tags,
          paths: options.paths,
          generatedAtMs: this.nowFn(),
          revalidateSeconds: options.revalidateSeconds,
          source: options.source,
          wordpressEndpoint: options.wordpressEndpoint,
        });
        return data;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, promise);
    return promise;
  }

  private refreshInBackground<T>(
    key: string,
    options: IsrFetchOptions,
    fetcher: () => Promise<T>
  ): void {
    if (this.inFlight.has(key)) {
      return;
    }
    this.coalescedFetch(key, options, fetcher).catch(() => {
      // Keep serving last-known-good snapshot if upstream WordPress temporarily fails
    });
  }

  revalidateByTag(tag: string): RevalidationResult {
    return this.revalidateByTags([tag]);
  }

  revalidateByTags(tags: string[]): RevalidationResult {
    const normalizedSet = new Set(
      tags.map((t) => t.trim().toLowerCase()).filter(Boolean)
    );
    const purgedKeys: string[] = [];

    for (const [key, entry] of this.store.entries()) {
      if (entry.tags.some((t) => normalizedSet.has(t.toLowerCase()))) {
        this.store.delete(key);
        purgedKeys.push(key);
      }
    }

    return {
      revalidated: true,
      purgedKeys,
      timestamp: new Date(this.nowFn()).toISOString(),
    };
  }

  revalidateByPath(path: string): RevalidationResult {
    const normalized = path.trim();
    const purgedKeys: string[] = [];

    for (const [key, entry] of this.store.entries()) {
      if (entry.paths.includes(normalized)) {
        this.store.delete(key);
        purgedKeys.push(key);
      }
    }

    return {
      revalidated: true,
      purgedKeys,
      timestamp: new Date(this.nowFn()).toISOString(),
    };
  }

  revalidateAll(): RevalidationResult {
    const purgedKeys = Array.from(this.store.keys());
    this.store.clear();
    return {
      revalidated: true,
      purgedKeys,
      timestamp: new Date(this.nowFn()).toISOString(),
    };
  }

  inspectKeys(): Array<{
    key: string;
    tags: string[];
    paths: string[];
    revalidateSeconds: number;
    ageSeconds: number;
  }> {
    const now = this.nowFn();
    return Array.from(this.store.values()).map((entry) => ({
      key: entry.key,
      tags: entry.tags,
      paths: entry.paths,
      revalidateSeconds: entry.revalidateSeconds,
      ageSeconds: Math.max(0, Math.floor((now - entry.generatedAtMs) / 1000)),
    }));
  }

  private buildMeta<T>(
    cacheStatus: IsrResponseMeta['cacheStatus'],
    entry: IsrCacheEntry<T>,
    ageSeconds: number
  ): IsrResponseMeta {
    return {
      cacheStatus,
      generatedAt: new Date(entry.generatedAtMs).toISOString(),
      revalidateSeconds: entry.revalidateSeconds,
      ageSeconds,
      source: entry.source,
      wordpressEndpoint: entry.wordpressEndpoint,
    };
  }
}

export function verifyRevalidationSecret(
  providedSecret: string | undefined,
  expectedSecret: string
): boolean {
  if (!providedSecret || !expectedSecret) return false;
  const providedBuf = Buffer.from(providedSecret, 'utf8');
  const expectedBuf = Buffer.from(expectedSecret, 'utf8');
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function parseRevalidateInterval(envValue: string | undefined, fallbackSeconds: number): number {
  if (!envValue) return fallbackSeconds;
  const parsed = Number.parseInt(envValue, 10);
  if (!Number.isFinite(parsed) || parsed < 5 || parsed > 86400) {
    return fallbackSeconds;
  }
  return parsed;
}
