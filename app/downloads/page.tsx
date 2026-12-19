import React from 'react';
import type { Metadata } from 'next';
import { getChurchPdfs } from '../../src/lib/wordpress';
import { PageHeader } from '../../src/components/ParishOrnament';
import { DownloadsArchiveFilter } from '../../src/components/DownloadsArchiveFilter';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Downloads & PDF Publications',
  description:
    "Open or download weekly Sunday bulletins, seasonal devotionals, stewardship reports, and architectural guides from St. Mary's Historic Parish.",
  alternates: { canonical: '/downloads' },
};

export default async function DownloadsPage() {
  const pdfs = await getChurchPdfs();

  return (
    <div>
      <PageHeader
        kicker="Parish Press & Archive"
        title="Downloads & PDF Publications"
        subtitle="Printed orders of service, seasonal prayer booklets, annual vestry stewardship reports, and historical monographs freely available to read or download."
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-16">
        <DownloadsArchiveFilter pdfs={pdfs} />
      </section>
    </div>
  );
}
