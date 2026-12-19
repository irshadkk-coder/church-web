'use client';

import React from 'react';
import { ErrorState } from '../src/components/StatusViews';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      message={
        error?.message || 'Unable to retrieve parish content right now. Please try again.'
      }
      onRetry={() => reset()}
    />
  );
}
