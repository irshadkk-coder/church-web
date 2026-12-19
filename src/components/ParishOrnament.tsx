import React from 'react';
import { Reveal } from './ParishMotion';
export { ArchivalImage } from './ArchivalImage';

export function OrnateDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[120px] bg-[#D5C7AE]" />
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        className="text-[#A68341] shrink-0"
      >
        <path
          d="M10 2V18M4 8H16"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="10" cy="8" r="2.2" fill="#F8F4EC" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span className="h-px flex-1 max-w-[120px] bg-[#D5C7AE]" />
    </div>
  );
}

interface PageHeaderProps {
  kicker: string;
  title: string;
  subtitle?: string;
}

export function PageHeader({ kicker, title, subtitle }: PageHeaderProps) {
  return (
    <section className="bg-[#F1EADF] border-b border-[#DDD2BE] py-14 sm:py-20">
      <Reveal className="max-w-4xl mx-auto px-6 text-center" y={12}>
        <p className="text-xs tracking-[0.22em] uppercase text-[#766558] font-medium">
          {kicker}
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.12] text-[#2A1F18]">
          {title}
        </h1>
        <OrnateDivider className="mt-6" />
        {subtitle && (
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#5A493D] max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}
      </Reveal>
    </section>
  );
}
