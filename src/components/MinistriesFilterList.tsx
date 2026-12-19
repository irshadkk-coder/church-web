'use client';

import React, { useMemo, useState } from 'react';
import { Mail, Search } from 'lucide-react';
import type { ChurchMinistry } from '../types/wordpress';
import { ArchivalImage } from './ArchivalImage';
import { RichWordPressContent } from './RichWordPressContent';
import { EmptyState } from './StatusViews';

interface MinistriesFilterListProps {
  ministries: ChurchMinistry[];
}

export function MinistriesFilterList({ ministries }: MinistriesFilterListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ministries.map((m) => m.category)));
    return ['All', ...unique];
  }, [ministries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ministries.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.leaderName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [ministries, selectedCategory, query]);

  if (ministries.length === 0) {
    return (
      <EmptyState
        title="No Ministries Published Yet"
        description="Parish ministries and guild schedules will appear here once published in WordPress."
      />
    );
  }

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-8 border-b border-[#DDD2BE]">
        <div
          role="tablist"
          aria-label="Filter ministries by area"
          className="flex flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-sm transition-colors whitespace-nowrap border ${
                  active
                    ? 'bg-[#6B1D2A] text-[#FDFBF7] border-[#6B1D2A] font-medium'
                    : 'bg-[#FDFBF7] text-[#4A3B31] border-[#DDD2BE] hover:border-[#A68341]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="ministry-search" className="sr-only">
            Search ministries
          </label>
          <Search
            className="w-4 h-4 text-[#766558] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="ministry-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ministries or leaders…"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FDFBF7] border border-[#DDD2BE] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:border-[#6B1D2A]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            title="No Ministries Matched Your Search"
            description="Try clearing your search term or selecting another ministry area."
            actionLabel="Show All Ministries"
            onAction={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
          />
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((ministry) => (
            <article
              key={ministry.id}
              className="bg-[#FDFBF7] border border-[#DDD2BE] flex flex-col"
            >
              {ministry.featuredImageUrl && (
                <ArchivalImage
                  src={ministry.featuredImageUrl}
                  alt={ministry.title}
                  aspectClass="aspect-[16/9]"
                />
              )}
              <div className="p-7 flex-1 flex flex-col">
                <p className="text-xs text-[#6B1D2A] font-medium">{ministry.category}</p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#2A1F18] leading-snug">
                  {ministry.title}
                </h2>
                <div className="mt-3 text-sm text-[#5A493D] flex-1">
                  <RichWordPressContent
                    html={ministry.contentHtml}
                    className="text-[15px] leading-relaxed"
                  />
                </div>

                <dl className="mt-6 pt-5 border-t border-[#EAE2D3] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="uppercase tracking-wider text-[#766558]">Schedule</dt>
                    <dd className="mt-0.5 text-[#2A1F18] font-medium">
                      {ministry.meetingSchedule}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-[#766558]">Location</dt>
                    <dd className="mt-0.5 text-[#2A1F18] font-medium">{ministry.location}</dd>
                  </div>
                </dl>

                <div className="mt-5 pt-4 border-t border-[#EAE2D3] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#5A493D]">
                    Coordinator:{' '}
                    <strong className="font-semibold text-[#2A1F18]">
                      {ministry.leaderName}
                    </strong>
                  </span>
                  <a
                    href={`mailto:${ministry.leaderEmail}?subject=${encodeURIComponent(
                      `Inquiry regarding ${ministry.title}`
                    )}`}
                    className="inline-flex items-center gap-1.5 text-[#6B1D2A] hover:text-[#4E131D] font-medium underline underline-offset-4 decoration-[#A68341]/50 whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    Contact Coordinator
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
