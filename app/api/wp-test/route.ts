import { NextRequest, NextResponse } from 'next/server';
import { verifyRevalidationSecret } from '../../../src/server/isrCache';
import { extractRevalidationSecret } from '../../../src/server/revalidation';
import {
  getWordPressTestTargetConfig,
  runWordPressConnectivityDiagnostics,
  type WPTestEndpointKey,
} from '../../../src/services/wordpress';

const ALLOWED_ENDPOINTS = new Set<WPTestEndpointKey>([
  'settings',
  'church_video',
  'church_pdf',
  'church_event',
  'church_ministry',
  'pages',
  'posts',
]);

export async function GET(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATION_SECRET?.trim() ?? '';
  const providedSecret = extractRevalidationSecret(
    {
      'x-revalidation-secret': request.headers.get('x-revalidation-secret') ?? undefined,
      authorization: request.headers.get('authorization') ?? undefined,
    },
    null
  );

  if (!expectedSecret || !verifyRevalidationSecret(providedSecret, expectedSecret)) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Unauthorized: invalid or missing REVALIDATION_SECRET header.',
      },
      {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  const endpointParam = request.nextUrl.searchParams.get('endpoint')?.trim().toLowerCase();
  let selectedEndpoints: WPTestEndpointKey[] | undefined;

  if (endpointParam && endpointParam !== 'all') {
    if (!ALLOWED_ENDPOINTS.has(endpointParam as WPTestEndpointKey)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Invalid "endpoint" parameter. Allowed values: all, settings, church_video, church_pdf, church_event, church_ministry, pages, posts.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }
    selectedEndpoints = [endpointParam as WPTestEndpointKey];
  }

  const targetConfig = getWordPressTestTargetConfig();
  if (!targetConfig.wpApiBaseUrl) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: targetConfig.configError ?? 'WORDPRESS_TEST_API_URL is not configured.',
      },
      {
        status: 400,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  const report = await runWordPressConnectivityDiagnostics(selectedEndpoints);
  return NextResponse.json(
    {
      ok: report.summary.failed === 0,
      ...report,
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
