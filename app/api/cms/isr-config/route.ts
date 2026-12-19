import { NextResponse } from 'next/server';
import { getWordPressConfig } from '../../../../src/lib/wordpress';

export async function GET() {
  const config = getWordPressConfig();

  return NextResponse.json({
    source: config.source,
    activeEndpoint: config.activeEndpointLabel,
    intervals: config.intervals,
    webhookConfigured: Boolean(process.env.REVALIDATION_SECRET?.trim()),
    cacheTags: ['pages', 'news', 'media', 'downloads', 'settings'],
  });
}
