import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildYouTubeEmbedUrl,
  estimateReadMinutes,
  extractYouTubeId,
  formatParishDate,
  isSafeUrl,
  parseWordPressBlocks,
  stripHtmlTags,
} from './wpSanitizer';

test('stripHtmlTags removes scripts, tags, and decodes WordPress entities', () => {
  const dirty = '<p>St. Mary&#8217;s &amp; Friends <script>alert(1)</script> — <em>Welcome</em></p>';
  assert.equal(stripHtmlTags(dirty), 'St. Mary’s & Friends — Welcome');
});

test('isSafeUrl allows https, mailto, tel, and relative paths while blocking javascript/data URIs', () => {
  assert.equal(isSafeUrl('https://stmaryshistoricparish.org/news'), true);
  assert.equal(isSafeUrl('mailto:office@stmaryshistoricparish.org'), true);
  assert.equal(isSafeUrl('tel:+16175550184'), true);
  assert.equal(isSafeUrl('/downloads'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example.com'), false);
});

test('parseWordPressBlocks converts HTML into safe structured blocks and neutralizes unsafe links', () => {
  const html = `
    <h2>Parish Stewardship</h2>
    <p>Visit <a href="https://example.org">our archive</a> or <a href="javascript:evil()">bad link</a>.</p>
    <blockquote>In quietness and confidence.</blockquote>
    <ul><li><strong>Sunday:</strong> 10:30 AM</li></ul>
    <script>window.pwned = true;</script>
  `;
  const blocks = parseWordPressBlocks(html);
  assert.equal(blocks.length, 4);
  assert.deepEqual(blocks[0], { type: 'heading', level: 2, text: 'Parish Stewardship' });
  assert.equal(blocks[1].type, 'paragraph');
  if (blocks[1].type === 'paragraph') {
    const links = blocks[1].segments.filter((s) => s.type === 'link');
    assert.equal(links.length, 1);
    assert.equal(links[0].type === 'link' && links[0].href, 'https://example.org');
  }
  assert.deepEqual(blocks[2], { type: 'blockquote', text: 'In quietness and confidence.' });
  assert.equal(blocks[3].type, 'list');
});

test('extractYouTubeId validates standard watch, short, embed, and rejects malformed inputs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=M7lc1UVf-VE'), 'M7lc1UVf-VE');
  assert.equal(extractYouTubeId('https://youtu.be/aqz-KE-bpKQ?t=42'), 'aqz-KE-bpKQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/ScMzIvxBSi4'), 'ScMzIvxBSi4');
  assert.equal(extractYouTubeId('https://evil.example.com/watch?v=M7lc1UVf-VE'), null);
  assert.equal(extractYouTubeId('javascript:alert(1)'), null);
  assert.equal(
    buildYouTubeEmbedUrl('M7lc1UVf-VE'),
    'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0&playsinline=1'
  );
  assert.equal(
    buildYouTubeEmbedUrl('M7lc1UVf-VE', { autoplay: true }),
    'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0&playsinline=1&autoplay=1'
  );
});

test('formatParishDate and estimateReadMinutes return human-readable editorial values', () => {
  assert.equal(formatParishDate('2026-12-20T12:00:00Z'), 'December 20, 2026');
  assert.equal(estimateReadMinutes('<p>' + 'grace '.repeat(410) + '</p>'), 3);
});
