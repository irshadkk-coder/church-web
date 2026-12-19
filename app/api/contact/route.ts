import { NextRequest, NextResponse } from 'next/server';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: 'Please submit a valid contact inquiry payload.' },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Malformed JSON payload.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json(
      { error: 'Please enter your full name (at least 2 characters).' },
      { status: 400 }
    );
  }

  if (!EMAIL_REGEX.test(email) || email.length > 180) {
    return NextResponse.json(
      { error: 'Please provide a valid email address.' },
      { status: 400 }
    );
  }

  if (subject.length < 2 || subject.length > 160) {
    return NextResponse.json(
      { error: 'Please choose or enter a subject for your inquiry.' },
      { status: 400 }
    );
  }

  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      {
        error:
          'Please enter a message of at least 10 characters so our parish office may assist you.',
      },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      received: true,
      referenceId: `PAR-${Date.now().toString(36).toUpperCase()}`,
      message:
        'Thank you for writing to St. Mary’s Historic Parish. Our parish office will respond within two business days.',
    },
    { status: 200 }
  );
}
