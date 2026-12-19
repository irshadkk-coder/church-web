import React from 'react';
import { RefreshCw, BookOpen } from 'lucide-react';

export function LoadingState({ message = 'Gathering parish records…' }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="max-w-5xl mx-auto px-6 py-20 text-center"
    >
      <div className="inline-flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-[#D8CCB6] border-t-[#6B1D2A] rounded-full animate-spin" />
        <p className="font-display italic text-xl text-[#5A493D]">{message}</p>
      </div>
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-left" aria-hidden="true">
        {[1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="bg-[#FDFBF7] border border-[#DDD2BE] p-6 space-y-3"
          >
            <div className="h-3 w-24 bg-[#EAE2D3]" />
            <div className="h-6 w-4/5 bg-[#EAE2D3]" />
            <div className="h-4 w-full bg-[#F1EADF]" />
            <div className="h-4 w-2/3 bg-[#F1EADF]" />
          </div>
        ))}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="bg-[#FDFBF7] border border-[#DDD2BE] px-8 py-14 text-center max-w-2xl mx-auto">
      <BookOpen className="w-7 h-7 mx-auto text-[#A68341]" aria-hidden="true" />
      <h3 className="mt-4 font-display text-2xl font-semibold text-[#2A1F18]">{title}</h3>
      <p className="mt-2 text-sm sm:text-base text-[#5A493D] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to Retrieve Parish Content',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="max-w-2xl mx-auto my-14 px-8 py-12 bg-[#FDFBF7] border border-[#C9A89B] text-center"
    >
      <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2A] font-medium">
        Notice
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[#2A1F18]">{title}</h2>
      <p className="mt-3 text-base text-[#5A493D] leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Try Again
        </button>
      )}
    </div>
  );
}
