import { NextRequest, NextResponse } from 'next/server';
import { getChurchPdfs, getChurchSettings } from '../../../../src/lib/wordpress';
import { buildParishPdfBuffer } from '../../../../src/server/pdfGenerator';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const requestedSlug = slug
    .replace(/\.pdf$/i, '')
    .replace(/[^a-z0-9-]/gi, '')
    .toLowerCase();

  const pdfs = await getChurchPdfs();
  const record = pdfs.find((item) => item.slug === requestedSlug);

  if (!record) {
    return NextResponse.json(
      { error: 'Requested PDF publication was not found.' },
      { status: 404 }
    );
  }

  const settings = await getChurchSettings();
  const pdfBuffer = buildParishPdfBuffer({
    title: record.title,
    subtitle: record.category,
    issueNumber: record.issueNumber,
    publishedDate: record.publishedDate,
    churchName: settings.church_name,
    address: `${settings.address_line_1}, ${settings.city}, ${settings.state} ${settings.postal_code}`,
    sections:
      record.summarySections.length > 0 ? record.summarySections : [record.description],
  });

  const isDownload = request.nextUrl.searchParams.get('download') === '1';

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${isDownload ? 'attachment' : 'inline'}; filename="${record.slug}.pdf"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
