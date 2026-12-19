import React from 'react';
import type { Metadata } from 'next';
import { getChurchMinistries } from '../../src/lib/wordpress';
import { PageHeader } from '../../src/components/ParishOrnament';
import { MinistriesFilterList } from '../../src/components/MinistriesFilterList';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Ministries & Activities',
  description:
    "Join parish choirs, neighbourhood pantry outreach, scripture reading circles, and family ministries at St. Mary's Historic Parish.",
  alternates: { canonical: '/ministries' },
};

export default async function MinistriesPage() {
  const ministries = await getChurchMinistries();

  return (
    <div>
      <PageHeader
        kicker="Parish Life & Guilds"
        title="Ministries & Activities"
        subtitle="From the gallery choir loft and altar guild to Thursday morning neighbourhood hospitality, every generation has a meaningful place to serve."
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-16">
        <MinistriesFilterList ministries={ministries} />
      </section>
    </div>
  );
}
