import React from 'react';
import type { Metadata } from 'next';
import { getChurchVideos } from '../../src/lib/wordpress';
import { PageHeader } from '../../src/components/ParishOrnament';
import { MediaLibraryFilter } from '../../src/components/MediaLibraryFilter';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Media & Recorded Sermons',
  description:
    "Watch recorded Sunday sermons, Choral Evensong performances, pipe organ recitals, and heritage lectures from St. Mary's Historic Parish.",
  alternates: { canonical: '/media' },
};

export default async function MediaPage() {
  const videos = await getChurchVideos();

  return (
    <div>
      <PageHeader
        kicker="Sermons, Evensong & Lectures"
        title="Parish Media & YouTube Library"
        subtitle="Recorded homilies from the pulpit, sacred choral music from the gallery loft, and historical lectures published through our WordPress media library."
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-16">
        <MediaLibraryFilter videos={videos} />
      </section>
    </div>
  );
}
