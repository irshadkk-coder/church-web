import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractRevalidationSecret,
  parseRevalidationRequest,
} from './revalidation';
import { IsrCacheEngine, verifyRevalidationSecret } from './isrCache';

test('parseRevalidationRequest maps canonical content types and WordPress aliases accurately', () => {
  const newsReq = parseRevalidationRequest({
    contentType: 'news',
    action: 'publish',
    slug: 'lent-vespers-2026',
    id: 105,
  });
  assert.equal(newsReq.ok, true);
  if (newsReq.ok) {
    assert.equal(newsReq.contentType, 'news');
    assert.equal(newsReq.action, 'publish');
    assert.equal(newsReq.slug, 'lent-vespers-2026');
    assert.equal(newsReq.id, 105);
    assert.deepEqual(newsReq.tags, ['news']);
  }

  const videoReq = parseRevalidationRequest({ contentType: 'church_video', action: 'update' });
  assert.equal(videoReq.ok, true);
  if (videoReq.ok) {
    assert.equal(videoReq.contentType, 'media');
    assert.deepEqual(videoReq.tags, ['media']);
  }

  const pdfReq = parseRevalidationRequest({ contentType: 'church_pdf', action: 'delete' });
  assert.equal(pdfReq.ok, true);
  if (pdfReq.ok) {
    assert.equal(pdfReq.contentType, 'downloads');
    assert.deepEqual(pdfReq.tags, ['downloads']);
  }

  const settingsReq = parseRevalidationRequest({ contentType: 'settings', action: 'update' });
  assert.equal(settingsReq.ok, true);
  if (settingsReq.ok) {
    assert.equal(settingsReq.contentType, 'settings');
    assert.deepEqual(settingsReq.tags, ['settings']);
  }

  const singlePageReq = parseRevalidationRequest({
    contentType: 'pages',
    slug: 'about-us',
    action: 'update',
  });
  assert.equal(singlePageReq.ok, true);
  if (singlePageReq.ok) {
    assert.deepEqual(singlePageReq.tags, ['page:about-us']);
  }
});

test('parseRevalidationRequest rejects empty, unknown, or malformed identifiers', () => {
  assert.equal(parseRevalidationRequest({}).ok, false);
  assert.equal(parseRevalidationRequest([]).ok, false);
  assert.equal(parseRevalidationRequest({ contentType: 'unknown_cpt' }).ok, false);
  assert.equal(parseRevalidationRequest({ tag: 'arbitrary-tag' }).ok, false);
  assert.equal(parseRevalidationRequest({ contentType: 'news', slug: '../etc/passwd' }).ok, false);
  assert.equal(parseRevalidationRequest({ contentType: 'news', id: -4 }).ok, false);
  assert.equal(parseRevalidationRequest({ contentType: 'news', action: 'drop_table' }).ok, false);
  assert.equal(parseRevalidationRequest({ path: '/wp-admin' }).ok, false);
});

test('extractRevalidationSecret and verifyRevalidationSecret enforce constant-time checks', () => {
  assert.equal(
    extractRevalidationSecret({ 'x-revalidation-secret': 'sec-header' }, {}),
    'sec-header'
  );
  assert.equal(
    extractRevalidationSecret({ authorization: 'Bearer sec-bearer' }, {}),
    'sec-bearer'
  );
  assert.equal(
    extractRevalidationSecret({}, { secret: 'sec-body' }),
    'sec-body'
  );
  assert.equal(extractRevalidationSecret({}, {}), undefined);

  assert.equal(verifyRevalidationSecret('sec-header', 'sec-header'), true);
  assert.equal(verifyRevalidationSecret('wrong', 'sec-header'), false);
  assert.equal(verifyRevalidationSecret('', 'sec-header'), false);
  assert.equal(verifyRevalidationSecret('sec-header', ''), false);
});

test('tag isolation purges only targeted content domains without clearing unrelated caches', async () => {
  const cache = new IsrCacheEngine();

  await Promise.all([
    cache.getOrFetch(
      'wp:page:about-us',
      {
        revalidateSeconds: 300,
        tags: ['pages', 'page:about-us'],
        paths: ['/about'],
        source: 'local-wordpress-demo',
        wordpressEndpoint: '/wp-json/wp/v2/pages?slug=about-us',
      },
      async () => ({ slug: 'about-us' })
    ),
    cache.getOrFetch(
      'wp:page:church-history',
      {
        revalidateSeconds: 300,
        tags: ['pages', 'page:church-history'],
        paths: ['/history'],
        source: 'local-wordpress-demo',
        wordpressEndpoint: '/wp-json/wp/v2/pages?slug=church-history',
      },
      async () => ({ slug: 'church-history' })
    ),
    cache.getOrFetch(
      'wp:news:list',
      {
        revalidateSeconds: 60,
        tags: ['news'],
        paths: ['/news'],
        source: 'local-wordpress-demo',
        wordpressEndpoint: '/wp-json/wp/v2/posts',
      },
      async () => ['post-1']
    ),
    cache.getOrFetch(
      'wp:videos',
      {
        revalidateSeconds: 120,
        tags: ['media'],
        paths: ['/media'],
        source: 'local-wordpress-demo',
        wordpressEndpoint: '/wp-json/wp/v2/church_video',
      },
      async () => ['video-1']
    ),
    cache.getOrFetch(
      'wp:pdfs',
      {
        revalidateSeconds: 120,
        tags: ['downloads'],
        paths: ['/downloads'],
        source: 'local-wordpress-demo',
        wordpressEndpoint: '/wp-json/wp/v2/church_pdf',
      },
      async () => ['pdf-1']
    ),
    cache.getOrFetch(
      'wp:settings',
      {
        revalidateSeconds: 300,
        tags: ['settings'],
        paths: ['/contact'],
        source: 'local-wordpress-demo',
        wordpressEndpoint: '/wp-json/parish/v1/settings',
      },
      async () => ({ church_name: "St. Mary's Historic Parish" })
    ),
  ]);

  const newsPurge = cache.revalidateByTags(['news']);
  assert.deepEqual(newsPurge.purgedKeys, ['wp:news:list']);

  const mediaPurge = cache.revalidateByTags(['media']);
  assert.deepEqual(mediaPurge.purgedKeys, ['wp:videos']);

  const downloadsPurge = cache.revalidateByTags(['downloads']);
  assert.deepEqual(downloadsPurge.purgedKeys, ['wp:pdfs']);

  const settingsPurge = cache.revalidateByTags(['settings']);
  assert.deepEqual(settingsPurge.purgedKeys, ['wp:settings']);

  const pagePurge = cache.revalidateByTags(['page:about-us']);
  assert.deepEqual(pagePurge.purgedKeys, ['wp:page:about-us']);
  assert.equal(
    cache.inspectKeys().some((entry) => entry.key === 'wp:page:church-history'),
    true
  );
});
