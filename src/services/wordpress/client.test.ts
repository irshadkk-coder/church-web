import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectInfinityFreeChallenge,
  getWordPressTestTargetConfig,
  runWordPressConnectivityDiagnostics,
} from './client';

test('detectInfinityFreeChallenge identifies InfinityFree aes.js / __test HTML interstitials', () => {
  const htmlChallenge =
    '<html><body><script type="text/javascript" src="/aes.js"></script><script>document.cookie="__test="+toNumbers("abc");</script><noscript>This site requires Javascript to work</noscript></body></html>';

  const detected = detectInfinityFreeChallenge('text/html; charset=UTF-8', htmlChallenge);
  assert.equal(detected.detected, true);
  assert.equal(detected.indicators.length >= 3, true);

  const validJson = detectInfinityFreeChallenge('application/json; charset=UTF-8', '[{"id":1}]');
  assert.equal(validJson.detected, false);
  assert.equal(validJson.indicators.length, 0);
});

test('getWordPressTestTargetConfig reads WORDPRESS_TEST_API_URL exclusively and ignores WORDPRESS_API_URL', () => {
  const prevTest = process.env.WORDPRESS_TEST_API_URL;
  const prevTestSettings = process.env.WORDPRESS_TEST_SETTINGS_URL;
  const prevLive = process.env.WORDPRESS_API_URL;

  try {
    delete process.env.WORDPRESS_TEST_API_URL;
    delete process.env.WORDPRESS_TEST_SETTINGS_URL;
    process.env.WORDPRESS_API_URL = 'https://live.example.org/wp-json/wp/v2';

    const unsetCfg = getWordPressTestTargetConfig();
    assert.equal(unsetCfg.wpApiBaseUrl, null);

    process.env.WORDPRESS_TEST_API_URL = 'https://church.kesug.com/wp-json/wp/v2/';
    const validCfg = getWordPressTestTargetConfig();
    assert.equal(validCfg.wpApiBaseUrl, 'https://church.kesug.com/wp-json/wp/v2');
    assert.equal(validCfg.settingsUrl, 'https://church.kesug.com/wp-json/parish/v1/settings');
    assert.equal(validCfg.targetOrigin, 'https://church.kesug.com');

    process.env.WORDPRESS_TEST_API_URL = 'http://127.0.0.1/wp-json/wp/v2';
    const blockedCfg = getWordPressTestTargetConfig();
    assert.equal(blockedCfg.wpApiBaseUrl, null);
  } finally {
    if (prevTest === undefined) delete process.env.WORDPRESS_TEST_API_URL;
    else process.env.WORDPRESS_TEST_API_URL = prevTest;
    if (prevTestSettings === undefined) delete process.env.WORDPRESS_TEST_SETTINGS_URL;
    else process.env.WORDPRESS_TEST_SETTINGS_URL = prevTestSettings;
    if (prevLive === undefined) delete process.env.WORDPRESS_API_URL;
    else process.env.WORDPRESS_API_URL = prevLive;
  }
});

test('runWordPressConnectivityDiagnostics validates ACF fields and flags InfinityFree challenge responses', async () => {
  const prevTest = process.env.WORDPRESS_TEST_API_URL;
  process.env.WORDPRESS_TEST_API_URL = 'https://church.kesug.com/wp-json/wp/v2';

  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);

    if (url.endsWith('/parish/v1/settings')) {
      return new Response(
        JSON.stringify({
          church_name: "St. Mary's Parish",
          phone: '555-0100',
          email: 'office@example.org',
          address_line_1: '10 Abbey Ln',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }

    if (url.includes('/church_video')) {
      return new Response(
        JSON.stringify([
          {
            id: 1,
            slug: 'sermon-1',
            title: { rendered: 'Advent Homily' },
            acf: {
              youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
              speaker: 'Fr. Thomas',
            },
          },
          {
            id: 2,
            slug: 'broken-video',
            title: { rendered: 'Missing Video Link' },
            acf: { youtube_url: 'not-a-youtube-url' },
          },
        ]),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }

    if (url.includes('/church_pdf')) {
      return new Response(
        '<html><script src="/aes.js"></script><script>document.cookie="__test=123"</script></html>',
        { status: 200, headers: { 'content-type': 'text/html' } }
      );
    }

    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  try {
    const report = await runWordPressConnectivityDiagnostics(
      ['settings', 'church_video', 'church_pdf'],
      mockFetch
    );

    assert.equal(report.configured, true);
    assert.equal(report.summary.total, 3);
    assert.equal(report.summary.passed, 2);
    assert.equal(report.summary.failed, 1);
    assert.equal(report.summary.infinityFreeBlocked, 1);

    const videoEp = report.endpoints.find((e) => e.key === 'church_video');
    assert.equal(videoEp?.itemCount, 2);
    assert.equal(
      videoEp?.acfIssues.some((i) => i.slug === 'broken-video' && i.field === 'acf.youtube_url'),
      true
    );

    const pdfEp = report.endpoints.find((e) => e.key === 'church_pdf');
    assert.equal(pdfEp?.ok, false);
    assert.equal(pdfEp?.infinityFreeChallenge.detected, true);
  } finally {
    if (prevTest === undefined) delete process.env.WORDPRESS_TEST_API_URL;
    else process.env.WORDPRESS_TEST_API_URL = prevTest;
  }
});
