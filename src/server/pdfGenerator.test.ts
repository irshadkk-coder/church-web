import test from 'node:test';
import assert from 'node:assert/strict';
import { buildParishPdfBuffer, escapePdfText } from './pdfGenerator';

test('escapePdfText escapes PDF parentheses, backslashes, and smart punctuation', () => {
  assert.equal(escapePdfText('St. Mary’s (Est. 1884) — Guide\\1'), "St. Mary's \\(Est. 1884\\) - Guide\\\\1");
});

test('buildParishPdfBuffer emits a valid PDF 1.4 binary with header, xref, and EOF', () => {
  const buf = buildParishPdfBuffer({
    title: 'Weekly Parish Bulletin',
    subtitle: 'Weekly Bulletins',
    issueNumber: 'Vol. CXLII · No. 50',
    publishedDate: '2026-12-13',
    churchName: "St. Mary's Historic Parish",
    address: '42 Abbey Cloister Lane, Boston, MA 02108',
    sections: ['Order of Worship for the Third Sunday of Advent.'],
  });

  const text = buf.toString('utf8');
  assert.equal(text.startsWith('%PDF-1.4\n'), true);
  assert.equal(text.includes('xref\n'), true);
  assert.equal(text.trimEnd().endsWith('%%EOF'), true);
  assert.equal(text.includes('Weekly Parish Bulletin'), true);
});
