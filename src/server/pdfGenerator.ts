/**
 * Minimal, dependency-free PDF 1.4 document generator so parish publications
 * open cleanly in browser PDF viewers and download as valid .pdf files.
 */

export interface ParishPdfContent {
  title: string;
  subtitle: string;
  issueNumber?: string;
  publishedDate: string;
  churchName: string;
  address: string;
  sections: string[];
}

export function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === '—' || ch === '–') return '-';
      if (ch === '’' || ch === '‘') return "'";
      if (ch === '“' || ch === '”') return '"';
      if (ch === '·') return '*';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildParishPdfBuffer(doc: ParishPdfContent): Buffer {
  const commands: string[] = [];

  // Warm archival ivory margin border
  commands.push('0.42 0.11 0.16 RG');
  commands.push('1.2 w');
  commands.push('42 42 528 708 re S');
  commands.push('0.65 0.51 0.25 RG');
  commands.push('0.5 w');
  commands.push('48 48 516 696 re S');

  // Header
  commands.push('0.42 0.11 0.16 rg');
  commands.push('BT /F2 11 Tf 72 712 Td (' + escapePdfText(doc.churchName.toUpperCase()) + ') Tj ET');

  commands.push('0.16 0.12 0.09 rg');
  const titleLines = wrapTextLines(doc.title, 44);
  let y = 682;
  for (const line of titleLines) {
    commands.push(`BT /F2 21 Tf 72 ${y} Td (${escapePdfText(line)}) Tj ET`);
    y -= 26;
  }

  const metaLine = [doc.issueNumber, doc.publishedDate, doc.subtitle].filter(Boolean).join('  *  ');
  commands.push('0.45 0.37 0.31 rg');
  commands.push(`BT /F1 10 Tf 72 ${y - 4} Td (${escapePdfText(metaLine)}) Tj ET`);

  // Horizontal rule
  y -= 22;
  commands.push('0.65 0.51 0.25 RG');
  commands.push(`0.8 w 72 ${y} m 540 ${y} l S`);
  y -= 28;

  // Body paragraphs
  commands.push('0.16 0.12 0.09 rg');
  for (const section of doc.sections) {
    const lines = wrapTextLines(section, 78);
    for (const line of lines) {
      if (y < 96) break;
      commands.push(`BT /F1 11 Tf 72 ${y} Td (${escapePdfText(line)}) Tj ET`);
      y -= 16;
    }
    y -= 12;
  }

  // Footer
  commands.push('0.65 0.51 0.25 RG');
  commands.push('0.5 w 72 76 m 540 76 l S');
  commands.push('0.45 0.37 0.31 rg');
  commands.push(
    `BT /F1 9 Tf 72 60 Td (${escapePdfText(doc.churchName + ' - ' + doc.address)}) Tj ET`
  );

  const streamContent = commands.join('\n');
  const streamLength = Buffer.byteLength(streamContent, 'utf8');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
