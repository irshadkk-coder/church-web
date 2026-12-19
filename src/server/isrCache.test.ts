import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IsrCacheEngine,
  parseRevalidateInterval,
  verifyRevalidationSecret,
} from './isrCache';
import { validateExternalWordPressUrl } from './urlSafety';

test('ISR cache returns MISS then HIT within TTL and STALE with background refresh after TTL', async () => {
  let fakeNow = 1_700_000_000_000;
  let fetchCount = 0;
  const cache = new IsrCacheEngine(() => fakeNow);

  const fetcher = async () => {
    fetchCount += 1;
    return { revision: fetchCount };
  };

  const options = {
    revalidateSeconds: 60,
    tags: ['news'],
    paths: ['/news'],
    source: 'local-wordpress-demo' as const,
    wordpressEndpoint: '/wp-json/wp/v2/posts',
  };

  const first = await cache.getOrFetch('wp:news', options, fetcher);
  assert.equal(first.meta.cacheStatus, 'MISS');
  assert.equal(first.data.revision, 1);

  fakeNow += 30_000; // 30s later -> still fresh
  const second = await cache.getOrFetch('wp:news', options, fetcher);
  assert.equal(second.meta.cacheStatus, 'HIT');
  assert.equal(second.data.revision, 1);
  assert.equal(fetchCount, 1);

  fakeNow += 40_000; // 70s total -> stale, returns cached snapshot & triggers background refresh
  const third = await cache.getOrFetch('wp:news', options, fetcher);
  assert.equal(third.meta.cacheStatus, 'STALE');
  assert.equal(third.data.revision, 1);

  // Let background microtask resolve
  await new Promise((resolve) => setTimeout(resolve, 10));
  const fourth = await cache.getOrFetch('wp:news', options, fetcher);
  assert.equal(fourth.meta.cacheStatus, 'HIT');
  assert.equal(fourth.data.revision, 2);
  assert.equal(fetchCount, 2);
});

test('ISR cache coalesces concurrent requests to avoid duplicate WordPress fetches', async () => {
  let fetchCount = 0;
  const cache = new IsrCacheEngine();

  const slowFetcher = async () => {
    fetchCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 25));
    return { ok: true };
  };

  const options = {
    revalidateSeconds: 120,
    tags: ['pages'],
    paths: ['/about'],
    source: 'local-wordpress-demo' as const,
    wordpressEndpoint: '/wp-json/wp/v2/pages',
  };

  const [a, b, c] = await Promise.all([
    cache.getOrFetch('wp:page:about', options, slowFetcher),
    cache.getOrFetch('wp:page:about', options, slowFetcher),
    cache.getOrFetch('wp:page:about', options, slowFetcher),
  ]);

  assert.equal(fetchCount, 1);
  assert.equal(a.data.ok, true);
  assert.equal(b.data.ok, true);
  assert.equal(c.data.ok, true);
});

test('ISR tag and path revalidation purges targeted entries accurately', async () => {
  const cache = new IsrCacheEngine();
  await cache.getOrFetch(
    'wp:news',
    {
      revalidateSeconds: 60,
      tags: ['news'],
      paths: ['/news'],
      source: 'local-wordpress-demo',
      wordpressEndpoint: '/wp-json/wp/v2/posts',
    },
    async () => ['article-1']
  );
  await cache.getOrFetch(
    'wp:pdfs',
    {
      revalidateSeconds: 120,
      tags: ['pdfs'],
      paths: ['/downloads'],
      source: 'local-wordpress-demo',
      wordpressEndpoint: '/wp-json/wp/v2/church_pdf',
    },
    async () => ['pdf-1']
  );

  const purgedNews = cache.revalidateByTag('news');
  assert.deepEqual(purgedNews.purgedKeys, ['wp:news']);
  assert.equal(cache.inspectKeys().length, 1);

  const purgedDownloads = cache.revalidateByPath('/downloads');
  assert.deepEqual(purgedDownloads.purgedKeys, ['wp:pdfs']);
  assert.equal(cache.inspectKeys().length, 0);
});

test('verifyRevalidationSecret and SSRF URL validator enforce strict security rules', () => {
  assert.equal(verifyRevalidationSecret('parish-secret-123', 'parish-secret-123'), true);
  assert.equal(verifyRevalidationSecret('wrong-secret', 'parish-secret-123'), false);
  assert.equal(verifyRevalidationSecret(undefined, 'parish-secret-123'), false);

  assert.equal(parseRevalidateInterval('90', 60), 90);
  assert.equal(parseRevalidateInterval('invalid', 60), 60);
  assert.equal(parseRevalidateInterval('1', 60), 60);

  assert.equal(
    validateExternalWordPressUrl('https://cms.stmarysparish.org/wp-json/wp/v2/'),
    'https://cms.stmarysparish.org/wp-json/wp/v2'
  );
  assert.equal(validateExternalWordPressUrl('https://your-wordpress-site.com/wp-json/wp/v2'), null);
  assert.equal(validateExternalWordPressUrl('http://127.0.0.1:8080/wp-json/wp/v2'), null);
  assert.equal(validateExternalWordPressUrl('http://169.254.169.254/latest/meta-data'), null);
  assert.equal(validateExternalWordPressUrl('http://192.168.1.50/wp-json/wp/v2'), null);
});
