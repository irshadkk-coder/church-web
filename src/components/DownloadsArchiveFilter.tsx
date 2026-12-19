'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { formatParishDate } from '../lib/wpSanitizer';
import type { ChurchPdf } from '../types/wordpress';
import { EmptyState } from './StatusViews';

interface DownloadsArchiveFilterProps {
  pdfs: ChurchPdf[];
}

export function DownloadsArchiveFilter({ pdfs }: DownloadsArchiveFilterProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(pdfs.map((doc) => doc.category)));
    return ['All', ...unique];
  }, [pdfs]);

  const filteredPdfs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pdfs.filter((doc) => {
      const matchesCat = selectedCategory === 'All' || doc.category === selectedCategory;
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        (doc.issueNumber ?? '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [pdfs, selectedCategory, query]);

  if (pdfs.length === 0) {
    return (
      <EmptyState
        title="No Publications Available Yet"
        description="Weekly bulletins, seasonal prayer booklets, and stewardship reports will appear here once published."
      />
    );
  }

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-8 border-b border-[#DDD2BE]">
        <div
          role="tablist"
          aria-label="Filter publications by category"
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
          <label htmlFor="pdf-search" className="sr-only">
            Search PDF publications
          </label>
          <Search
            className="w-4 h-4 text-[#766558] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="pdf-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bulletins or guides…"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FDFBF7] border border-[#DDD2BE] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:border-[#6B1D2A]"
          />
        </div>
      </div>

      {filteredPdfs.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            title="No Publications Matched"
            description="Try clearing your search or choosing another publication category."
            actionLabel="Show All Publications"
            onAction={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
          />
        </div>
      ) : (
        <div className="mt-8 bg-[#FDFBF7] border border-[#DDD2BE] divide-y divide-[#EAE2D3]">
          {filteredPdfs.map((pdf) => (
            <article
              key={pdf.id}
              className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="max-w-3xl">
                <div className="text-xs text-[#766558] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[#6B1D2A] font-medium">{pdf.category}</span>
                  {pdf.issueNumber && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{pdf.issueNumber}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <time dateTime={pdf.publishedDate} className="tabular-nums">
                    {formatParishDate(pdf.publishedDate)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pdf.pageCount} pages</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pdf.fileSize}</span>
                </div>

                <h2 className="mt-2 font-display text-2xl sm:text-[28px] font-semibold text-[#2A1F18] leading-snug">
                  {pdf.title}
                </h2>

                <p className="mt-2 text-sm sm:text-[15px] text-[#5A493D] leading-relaxed">
                  {pdf.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={pdf.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${pdf.title} PDF in new tab`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-[#2A1F18] bg-[#F8F4EC] border border-[#CBBBA0] hover:border-[#6B1D2A] hover:text-[#6B1D2A] transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Open PDF
                </a>
                <a
                  href={`${pdf.pdfUrl}${pdf.pdfUrl.includes('?') ? '&' : '?'}download=1`}
                  download={`${pdf.slug}.pdf`}
                  aria-label={`Download ${pdf.title} PDF`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download PDF
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
