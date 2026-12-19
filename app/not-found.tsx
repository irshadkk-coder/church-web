import React from 'react';
import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <section className="max-w-2xl mx-auto px-6 py-24 text-center">
      <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">Page Not Found</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold text-[#2A1F18]">
        We Could Not Find That Page
      </h1>
      <p className="mt-4 text-base text-[#5A493D] leading-relaxed">
        The parish notice or page you requested may have moved or been archived.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors"
        >
          Return to Home
        </Link>
      </div>
    </section>
  );
}
