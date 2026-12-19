import React from 'react';
import type { Metadata } from 'next';
import { getCategories, getChurchEvents, getNewsArticles } from '../../src/lib/wordpress';
import { PageHeader } from '../../src/components/ParishOrnament';
import { NewsFeedFilter } from '../../src/components/NewsFeedFilter';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'News & Announcements',
  description:
    "Read the latest parish notices, liturgical schedules, restoration reports, and upcoming gatherings at St. Mary's Historic Parish.",
  alternates: { canonical: '/news' },
};

export default async function NewsPage() {
  const [articles, categories, events] = await Promise.all([
    getNewsArticles(),
    getCategories(),
    getChurchEvents(),
  ]);

  return (
    <div>
      <PageHeader
        kicker="Parish Broadsheet"
        title="News & Announcements"
        subtitle="Official parish letters, seasonal worship schedules, outreach drives, and restoration updates published directly from the Parish Office."
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-16">
        <NewsFeedFilter articles={articles} categories={categories} events={events} />
      </section>
    </div>
  );
}
