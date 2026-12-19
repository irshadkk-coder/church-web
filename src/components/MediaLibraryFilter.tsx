'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { ChurchVideo } from '../types/wordpress';
import { EmptyState } from './StatusViews';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

const POSTER_CYCLE = [
  '/images/church_hero_sanctuary_1797320733421.webp',
  '/images/church_choir_organ_1797320730206.webp',
  '/images/church_community_fellowship_1797320731983.webp',
  '/images/church_archive_manuscript_1797320731576.webp',
  '/images/church_exterior_heritage_1797320730172.webp',
];

interface MediaLibraryFilterProps {
  videos: ChurchVideo[];
}

export function MediaLibraryFilter({ videos }: MediaLibraryFilterProps) {
  const [selectedSeries, setSelectedSeries] = useState<string>('All');
  const [query, setQuery] = useState('');

  const seriesList = useMemo(() => {
    const unique = Array.from(new Set(videos.map((v) => v.series)));
    return ['All', ...unique];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((video) => {
      const matchesSeries = selectedSeries === 'All' || video.series === selectedSeries;
      const matchesQuery =
        !q ||
        video.title.toLowerCase().includes(q) ||
        video.speaker.toLowerCase().includes(q) ||
        video.description.toLowerCase().includes(q) ||
        (video.scriptureReference ?? '').toLowerCase().includes(q);
      return matchesSeries && matchesQuery;
    });
  }, [videos, selectedSeries, query]);

  if (videos.length === 0) {
    return (
      <EmptyState
        title="No Recordings Available Yet"
        description="Recorded sermons and Evensong videos will appear here once added in WordPress."
      />
    );
  }

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-8 border-b border-[#DDD2BE]">
        <div
          role="tablist"
          aria-label="Filter videos by series"
          className="flex flex-wrap items-center gap-2"
        >
          {seriesList.map((series) => {
            const active = selectedSeries === series;
            return (
              <button
                key={series}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedSeries(series)}
                className={`px-4 py-2 text-sm transition-colors whitespace-nowrap border ${
                  active
                    ? 'bg-[#6B1D2A] text-[#FDFBF7] border-[#6B1D2A] font-medium'
                    : 'bg-[#FDFBF7] text-[#4A3B31] border-[#DDD2BE] hover:border-[#A68341]'
                }`}
              >
                {series}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="media-search" className="sr-only">
            Search sermons and recordings
          </label>
          <Search
            className="w-4 h-4 text-[#766558] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="media-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sermons or scripture…"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FDFBF7] border border-[#DDD2BE] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:border-[#6B1D2A]"
          />
        </div>
      </div>

      {filteredVideos.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            title="No Recordings Found"
            description="No sermons or recitals matched your selected series or search term."
            actionLabel="Show All Recordings"
            onAction={() => {
              setSelectedSeries('All');
              setQuery('');
            }}
          />
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVideos.map((video, idx) => (
            <YouTubeEmbedPlayer
              key={video.id}
              video={video}
              posterImage={POSTER_CYCLE[idx % POSTER_CYCLE.length]}
            />
          ))}
        </div>
      )}
    </>
  );
}
