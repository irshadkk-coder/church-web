import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPageBySlug } from '../../src/lib/wordpress';
import { ArchivalImage, OrnateDivider, PageHeader } from '../../src/components/ParishOrnament';
import { RichWordPressContent } from '../../src/components/RichWordPressContent';
import { EmptyState } from '../../src/components/StatusViews';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Church History (1884 – Present)',
  description:
    "Explore the 140-year architectural and spiritual chronicle of St. Mary's Historic Parish, from our 1884 cornerstone to our stained glass and 1908 pipe organ.",
  alternates: { canonical: '/history' },
};

export default async function HistoryPage() {
  const page = await getPageBySlug('church-history');

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20">
        <EmptyState
          title="Church History Unavailable"
          description="Our historical chronicle is currently being updated in WordPress."
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        kicker={page.subtitle || 'Archival Chronicle · 1884–Present'}
        title={page.title}
        subtitle={page.excerpt}
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 max-w-prose">
            <RichWordPressContent html={page.contentHtml} dropCap />
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="vintage-frame p-4 bg-[#FDFBF7]">
              <ArchivalImage
                src={page.featuredImageUrl}
                alt="1884 parish vestry register and architectural blueprint of the bell tower"
                caption={page.featuredImageCaption}
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="bg-[#FDFBF7] border border-[#DDD2BE] p-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">
                Archival Monograph
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#2A1F18]">
                Self-Guided Architectural Tour
              </h2>
              <p className="mt-2 text-sm text-[#5A493D] leading-relaxed">
                Download our illustrated sixteen-page walking guide describing the 1884 hammerbeam
                roof, seven Beatitudes stained-glass windows, and 1908 gallery organ.
              </p>
              <Link
                href="/downloads"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60"
              >
                View in Parish Publications
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {page.historicalMilestones.length > 0 && (
        <section className="bg-[#F1EADF] border-y border-[#DDD2BE] py-16 sm:py-24">
          <div className="max-w-5xl mx-auto px-6 sm:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">Selected Annals</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
                Milestones Across Three Centuries
              </h2>
              <OrnateDivider className="mt-5" />
            </div>

            <ol className="mt-14 space-y-8">
              {page.historicalMilestones.map((milestone) => (
                <li
                  key={milestone.year}
                  className="bg-[#FDFBF7] border border-[#DDD2BE] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start"
                >
                  <div className="md:col-span-3 md:border-r md:border-[#EAE2D3] md:pr-6">
                    <span className="font-display text-4xl sm:text-5xl font-semibold text-[#6B1D2A] tabular-nums leading-none">
                      {milestone.year}
                    </span>
                    <p className="mt-2 text-xs tracking-[0.16em] uppercase text-[#766558]">
                      {milestone.era}
                    </p>
                  </div>

                  <div className="md:col-span-9">
                    <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-[#2A1F18]">
                      {milestone.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base text-[#5A493D] leading-relaxed">
                      {milestone.description}
                    </p>
                    {milestone.archivalNote && (
                      <p className="mt-3 text-xs font-mono text-[#766558]">
                        Archive Reference: {milestone.archivalNote}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
