'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { formatParishDate } from '../lib/wpSanitizer';
import type { ChurchEvent, NewsArticle, WPCategory } from '../types/wordpress';
import { ArchivalImage } from './ArchivalImage';
import { EmptyState } from './StatusViews';

interface NewsFeedFilterProps {
  articles: NewsArticle[];
  categories: WPCategory[];
  events: ChurchEvent[];
}

export function NewsFeedFilter({ articles, categories, events }: NewsFeedFilterProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCat =
        selectedCategoryId === 'all' ||
        article.categories.some((cat) => cat.id === selectedCategoryId);
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.authorName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [articles, selectedCategoryId, searchQuery]);

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-8 border-b border-[#DDD2BE]">
        <div
          role="tablist"
          aria-label="Filter announcements by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === 'all'}
            onClick={() => setSelectedCategoryId('all')}
            className={`px-4 py-2 text-sm transition-colors whitespace-nowrap border ${
              selectedCategoryId === 'all'
                ? 'bg-[#6B1D2A] text-[#FDFBF7] border-[#6B1D2A] font-medium'
                : 'bg-[#FDFBF7] text-[#4A3B31] border-[#DDD2BE] hover:border-[#A68341]'
            }`}
          >
            All Notices
          </button>
          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-4 py-2 text-sm transition-colors whitespace-nowrap border ${
                  active
                    ? 'bg-[#6B1D2A] text-[#FDFBF7] border-[#6B1D2A] font-medium'
                    : 'bg-[#FDFBF7] text-[#4A3B31] border-[#DDD2BE] hover:border-[#A68341]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="news-search" className="sr-only">
            Search parish news
          </label>
          <Search
            className="w-4 h-4 text-[#766558] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="news-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search announcements…"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FDFBF7] border border-[#DDD2BE] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:border-[#6B1D2A]"
          />
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8 space-y-8">
          {filteredArticles.length === 0 ? (
            <EmptyState
              title="No Announcements Found"
              description="No parish notices matched your current filter or search terms."
              actionLabel={articles.length > 0 ? 'View All Announcements' : undefined}
              onAction={
                articles.length > 0
                  ? () => {
                      setSelectedCategoryId('all');
                      setSearchQuery('');
                    }
                  : undefined
              }
            />
          ) : (
            filteredArticles.map((article, index) => (
              <article
                key={article.id}
                className="bg-[#FDFBF7] border border-[#DDD2BE] overflow-hidden"
              >
                {index === 0 && article.featuredImageUrl && (
                  <ArchivalImage
                    src={article.featuredImageUrl}
                    alt={article.title}
                    aspectClass="aspect-[16/9]"
                  />
                )}
                <div className="p-6 sm:p-8">
                  <div className="text-xs text-[#766558] flex flex-wrap items-center gap-x-2 gap-y-1">
                    {article.isPinnedAnnouncement && (
                      <>
                        <span className="text-[#A68341] font-semibold uppercase tracking-wider">
                          Featured Notice
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    {article.categories.map((cat, idx) => (
                      <React.Fragment key={cat.id}>
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        <span className="text-[#6B1D2A] font-medium">{cat.name}</span>
                      </React.Fragment>
                    ))}
                    <span aria-hidden="true">·</span>
                    <time dateTime={article.publishedAt} className="tabular-nums">
                      {formatParishDate(article.publishedAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.readMinutes} min read</span>
                  </div>

                  <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-semibold text-[#2A1F18] leading-snug">
                    <Link
                      href={`/news/${article.slug}`}
                      className="hover:text-[#6B1D2A] transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="mt-3 text-sm sm:text-base text-[#5A493D] leading-relaxed">
                    {article.excerpt}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#EAE2D3] flex flex-wrap items-center justify-between gap-4 text-sm">
                    <span className="text-xs text-[#766558]">
                      By {article.authorName}, {article.authorRole}
                    </span>
                    <Link
                      href={`/news/${article.slug}`}
                      className="inline-flex items-center gap-1.5 font-medium text-[#6B1D2A] hover:text-[#4E131D]"
                    >
                      Read Article
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        <aside className="lg:col-span-4 bg-[#FDFBF7] border border-[#DDD2BE] p-6 sm:p-7">
          <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">Parish Calendar</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#2A1F18]">
            Upcoming Services &amp; Gatherings
          </h2>

          {events.length === 0 ? (
            <p className="mt-4 text-sm text-[#5A493D]">
              Upcoming parish gatherings will appear here once published.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-[#EAE2D3]">
              {events.map((event) => (
                <li key={event.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-xs font-mono tabular-nums text-[#6B1D2A]">
                    {formatParishDate(event.eventDate)} · {event.eventTime}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#2A1F18] leading-snug">
                    {event.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5A493D] leading-relaxed">{event.summary}</p>
                  <p className="mt-1.5 text-xs text-[#766558]">{event.location}</p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </>
  );
}
