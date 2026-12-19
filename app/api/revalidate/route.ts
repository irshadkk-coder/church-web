import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { verifyRevalidationSecret } from '../../../src/server/isrCache';
import {
  extractRevalidationSecret,
  parseRevalidationRequest,
} from '../../../src/server/revalidation';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Malformed JSON payload.',
      },
      { status: 400 }
    );
  }

  const expectedSecret = process.env.REVALIDATION_SECRET?.trim() ?? '';
  const providedSecret = extractRevalidationSecret(
    {
      'x-revalidation-secret': request.headers.get('x-revalidation-secret') ?? undefined,
      authorization: request.headers.get('authorization') ?? undefined,
    },
    body
  );

  if (!expectedSecret || !verifyRevalidationSecret(providedSecret, expectedSecret)) {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Unauthorized: invalid or missing revalidation secret.',
      },
      { status: 401 }
    );
  }

  const parsed = parseRevalidationRequest(body);
  if (parsed.ok === false) {
    return NextResponse.json(
      {
        revalidated: false,
        error: parsed.error,
      },
      { status: 400 }
    );
  }

  if (parsed.mode === 'path' && parsed.path) {
    revalidatePath(parsed.path);
  } else {
    for (const tag of parsed.tags) {
      revalidateTag(tag, { expire: 0 });
    }
  }

  return NextResponse.json(
    {
      revalidated: true,
      contentType: parsed.contentType ?? null,
      action: parsed.action ?? null,
      slug: parsed.slug ?? null,
      id: parsed.id ?? null,
      tags: parsed.tags,
      path: parsed.path ?? null,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
