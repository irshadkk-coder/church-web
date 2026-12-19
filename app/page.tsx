import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { getHomePagePayload } from '../src/lib/wordpress';
import { formatParishDate } from '../src/lib/wpSanitizer';
import { ArchivalImage, OrnateDivider } from '../src/components/ParishOrnament';
import {
  HeroBackdropZoom,
  HeroItem,
  HeroStagger,
  Reveal,
  RevealItem,
  RevealStagger,
} from '../src/components/ParishMotion';
import { RichWordPressContent } from '../src/components/RichWordPressContent';
import { YouTubeEmbedPlayer } from '../src/components/YouTubeEmbedPlayer';

export const revalidate = 60;

export const metadata: Metadata = {
  title: "St. Mary's Historic Parish – Est. 1884 | Worship, Heritage & Fellowship",
  description:
    "Welcome to St. Mary's Historic Parish. Explore Sunday worship times, parish history, ministries, sermons, bulletins, and fellowship since 1884.",
  alternates: {
    canonical: '/',
  },
};

const VIDEO_POSTERS = [
  '/images/church_hero_sanctuary_1797320733421.webp',
  '/images/church_choir_organ_1797320730206.webp',
  '/images/church_community_fellowship_1797320731983.webp',
];

export default async function HomePage() {
  const {
    settings,
    homePage,
    latestNews,
    upcomingEvents,
    ministries,
    featuredVideos,
    latestPdfs,
  } = await getHomePagePayload();

  const heroImageSrc =
    homePage.featuredImageUrl ?? '/images/church_hero_sanctuary_1797320733421.webp';

  return (
    <div>
      {/* 1. Antique-Style Sanctuary Hero */}
      <section className="relative bg-[#1E1510] text-[#FDFBF7] overflow-hidden border-b border-[#A68341]/40">
        <HeroBackdropZoom className="absolute inset-0">
          <Image
            src={heroImageSrc}
            alt="Golden hour sunlight streaming through stained glass inside St. Mary's Historic Parish sanctuary"
            fill
            preload
            sizes="100vw"
            unoptimized={/^https?:\/\//i.test(heroImageSrc)}
            className="object-cover object-center opacity-55"
          />
        </HeroBackdropZoom>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B130E]/92 via-[#1B130E]/55 to-[#1B130E]/35 pointer-events-none" />

        <HeroStagger className="relative max-w-5xl mx-auto px-6 sm:px-8 py-24 sm:py-32 lg:py-36 text-center">
          <HeroItem>
            <p className="text-xs sm:text-[13px] tracking-[0.26em] uppercase text-[#E5CFA0] font-medium">
              Established {settings.founded_year} · {settings.city}, {settings.state}
            </p>
          </HeroItem>
          <HeroItem>
            <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.08] tracking-tight text-[#FDFBF7] max-w-4xl mx-auto">
              {settings.welcome_headline}
            </h1>
          </HeroItem>
          <HeroItem>
            <p className="mt-6 text-base sm:text-lg lg:text-[19px] leading-relaxed text-[#EFE6D8] max-w-2xl mx-auto">
              {settings.welcome_message}
            </p>
          </HeroItem>

          <HeroItem>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-5">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] border border-[#A68341]/50 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md whitespace-nowrap"
              >
                Plan Your Sunday Visit
              </Link>
              <Link
                href="/about"
                className="group inline-flex items-center gap-2 text-sm sm:text-base text-[#F2E7D3] hover:text-[#FDFBF7] underline underline-offset-4 decoration-[#D8BE87]/70 transition-colors whitespace-nowrap"
              >
                About Our Parish
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </HeroItem>
        </HeroStagger>
      </section>

      {/* Operational Worship Utility Ribbon */}
      <section
        aria-label="Weekly Worship Schedule Summary"
        className="bg-[#FDFBF7] border-b border-[#DDD2BE]"
      >
        <RevealStagger className="max-w-7xl mx-auto px-6 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-sm">
          {settings.worship_schedule.map((item) => (
            <RevealItem
              key={`${item.day}-${item.time}`}
              className="flex flex-col border-b sm:border-b-0 sm:border-r last:border-0 border-[#EAE2D3] pb-3 sm:pb-0 sm:pr-4"
            >
              <span className="text-xs tracking-[0.15em] uppercase text-[#766558] tabular-nums">
                {item.day} · {item.time}
              </span>
              <span className="mt-1 font-display text-lg font-semibold text-[#2A1F18]">
                {item.serviceName}
              </span>
            </RevealItem>
          ))}
        </RevealStagger>
      </section>

      {/* 2. Church Introduction (2-Column Editorial Split) */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
              A House of Prayer Since {settings.founded_year}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#2A1F18] leading-tight">
              {homePage.title}
            </h2>
            <div className="mt-6 max-w-prose">
              <RichWordPressContent html={homePage.contentHtml} dropCap />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm">
              <Link
                href="/history"
                className="group inline-flex items-center gap-2 font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60 transition-colors"
              >
                Read Our 140-Year Chronicle
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-[#5A493D] hover:text-[#2A1F18] underline underline-offset-4 decoration-[#D8CCB6] transition-colors"
              >
                Meet Our Clergy &amp; Vestry
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5 flex flex-col">
            <div className="vintage-frame p-4 bg-[#FDFBF7] flex-1 flex flex-col">
              <ArchivalImage
                src="/images/church_exterior_heritage_1797320730172.webp"
                alt="Limestone exterior and bell tower of St. Mary's Historic Parish in autumn morning light"
                aspectClass="aspect-[4/3] lg:flex-1 lg:aspect-auto min-h-[280px]"
                className="flex-1 flex flex-col"
              />
              <div className="mt-4 pt-4 border-t border-[#EAE2D3] text-center">
                <p className="font-display italic text-lg text-[#2A1F18]">
                  “{homePage.heroQuote ?? settings.motto}”
                </p>
                <p className="mt-1 text-xs tracking-[0.18em] uppercase text-[#766558]">
                  {homePage.heroQuoteSource ?? 'Isaiah 30:15'}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Latest News & Upcoming Events */}
      <section className="bg-[#F1EADF] border-y border-[#DDD2BE] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#D8CCB6]">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
                Parish Broadsheet
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
                Latest News &amp; Upcoming Gatherings
              </h2>
            </div>
            <Link
              href="/news"
              className="group inline-flex items-center gap-2 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60 whitespace-nowrap transition-colors"
            >
              All News &amp; Announcements
              <ArrowRight
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              {latestNews.length === 0 ? (
                <div className="bg-[#FDFBF7] border border-[#DDD2BE] p-8 text-sm text-[#5A493D]">
                  No parish news notices have been published yet.
                </div>
              ) : (
                latestNews.map((article, idx) => (
                  <Reveal key={article.id} delay={idx * 0.08}>
                    <article className="bg-[#FDFBF7] border border-[#DDD2BE] p-6 sm:p-7 hover:border-[#B9A483] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(42,31,24,0.12)] transition-all duration-300">
                      <div className="text-xs text-[#766558] flex flex-wrap items-center gap-x-2 gap-y-1">
                        {article.categories[0] && (
                          <>
                            <span className="text-[#6B1D2A] font-medium">
                              {article.categories[0].name}
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <time dateTime={article.publishedAt} className="tabular-nums">
                          {formatParishDate(article.publishedAt)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.readMinutes} min read</span>
                      </div>

                      <h3
                        className={`mt-2.5 font-display font-semibold text-[#2A1F18] leading-snug ${
                          idx === 0 ? 'text-2xl sm:text-3xl' : 'text-2xl'
                        }`}
                      >
                        <Link
                          href={`/news/${article.slug}`}
                          className="hover:text-[#6B1D2A] transition-colors"
                        >
                          {article.title}
                        </Link>
                      </h3>

                      <p className="mt-2.5 text-sm sm:text-[15px] text-[#5A493D] leading-relaxed">
                        {article.excerpt}
                      </p>

                      <div className="mt-4">
                        <Link
                          href={`/news/${article.slug}`}
                          className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] transition-colors"
                        >
                          Read Full Notice
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                ))
              )}
            </div>

            <Reveal delay={0.12} className="lg:col-span-5 flex">
              <aside className="w-full bg-[#FDFBF7] border border-[#DDD2BE] p-6 sm:p-8 flex flex-col">
              <div className="pb-4 border-b border-[#EAE2D3]">
                <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">
                  Liturgical Calendar
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#2A1F18]">
                  Upcoming Parish Events
                </h3>
              </div>

              {upcomingEvents.length === 0 ? (
                <p className="mt-5 text-sm text-[#5A493D] flex-1">
                  Upcoming parish events will appear here once scheduled.
                </p>
              ) : (
                <ol className="mt-2 divide-y divide-[#EAE2D3] flex-1">
                  {upcomingEvents.map((event) => {
                    const dt = new Date(event.eventDate + 'T12:00:00Z');
                    const validDate = !Number.isNaN(dt.getTime());
                    const month = validDate
                      ? new Intl.DateTimeFormat('en-US', {
                          month: 'short',
                          timeZone: 'UTC',
                        }).format(dt)
                      : 'TBA';
                    const day = validDate
                      ? new Intl.DateTimeFormat('en-US', {
                          day: '2-digit',
                          timeZone: 'UTC',
                        }).format(dt)
                      : '--';

                    return (
                      <li key={event.id} className="py-5 flex gap-4">
                        <div className="w-14 shrink-0 text-center border border-[#DDD2BE] bg-[#F8F4EC] py-2 self-start">
                          <span className="block text-[11px] uppercase tracking-widest text-[#6B1D2A] font-medium">
                            {month}
                          </span>
                          <span className="block font-display text-2xl font-semibold text-[#2A1F18] leading-none mt-0.5 tabular-nums">
                            {day}
                          </span>
                        </div>
                        <div className="min-w-0">
                          {event.liturgicalSeason && (
                            <p className="text-xs text-[#766558]">{event.liturgicalSeason}</p>
                          )}
                          <h4 className="font-display text-xl font-semibold text-[#2A1F18] leading-snug">
                            {event.title}
                          </h4>
                          <p className="mt-1 text-xs text-[#5A493D] tabular-nums">
                            {event.eventTime} · {event.location}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div className="mt-6 pt-4 border-t border-[#EAE2D3]">
                <Link
                  href="/contact"
                  className="text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60 transition-colors"
                >
                  Inquire about weddings, baptisms, or parish visits
                </Link>
              </div>
            </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Ministries Overview */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-24">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DDD2BE]">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
              Service &amp; Fellowship
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
              Ministries &amp; Parish Guilds
            </h2>
          </div>
          <Link
            href="/ministries"
            className="group inline-flex items-center gap-2 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60 whitespace-nowrap transition-colors"
          >
            Explore All Ministries
            <ArrowRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </Reveal>

        <RevealStagger className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
          {ministries.map((ministry) => (
            <RevealItem key={ministry.id} className="flex">
              <article className="w-full bg-[#FDFBF7] border border-[#DDD2BE] p-6 flex flex-col hover:border-[#B9A483] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(42,31,24,0.12)] transition-all duration-300">
                <p className="text-xs text-[#6B1D2A] font-medium">{ministry.category}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#2A1F18] leading-snug">
                  {ministry.title}
                </h3>
                <p className="mt-3 text-sm text-[#5A493D] leading-relaxed flex-1">
                  {ministry.summary}
                </p>
                <div className="mt-5 pt-4 border-t border-[#EAE2D3] text-xs text-[#766558] space-y-1">
                  <p>{ministry.meetingSchedule}</p>
                  <p>{ministry.location}</p>
                </div>
              </article>
            </RevealItem>
          ))}
        </RevealStagger>
      </section>

      {/* 5. Featured YouTube Videos */}
      <section className="bg-[#F1EADF] border-y border-[#DDD2BE] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#D8CCB6]">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
                Recorded Word &amp; Sacred Song
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
                Featured Sermons &amp; Evensong
              </h2>
            </div>
            <Link
              href="/media"
              className="group inline-flex items-center gap-2 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60 whitespace-nowrap transition-colors"
            >
              Browse Full Media Library
              <ArrowRight
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>

          <RevealStagger className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredVideos.map((video, idx) => (
              <RevealItem key={video.id} className="flex">
                <YouTubeEmbedPlayer
                  video={video}
                  posterImage={VIDEO_POSTERS[idx % VIDEO_POSTERS.length]}
                />
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* 6. Latest PDF Publications */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-24">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DDD2BE]">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
              Parish Press &amp; Bulletins
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
              Latest Printed Publications (PDF)
            </h2>
          </div>
          <Link
            href="/downloads"
            className="group inline-flex items-center gap-2 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60 whitespace-nowrap transition-colors"
          >
            All Downloads &amp; Archives
            <ArrowRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </Reveal>

        <div className="mt-8 divide-y divide-[#DDD2BE] border-b border-[#DDD2BE]">
          {latestPdfs.map((pdf, idx) => (
            <Reveal
              key={pdf.id}
              delay={idx * 0.06}
              className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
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
                  <span className="tabular-nums">{pdf.pageCount} pages</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pdf.fileSize}</span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#2A1F18]">
                  {pdf.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#5A493D] leading-relaxed">{pdf.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={pdf.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm text-[#2A1F18] bg-[#FDFBF7] border border-[#CBBBA0] hover:border-[#6B1D2A] hover:text-[#6B1D2A] transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Open PDF
                </a>
                <a
                  href={`${pdf.pdfUrl}${pdf.pdfUrl.includes('?') ? '&' : '?'}download=1`}
                  download={`${pdf.slug}.pdf`}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 7. Parish Contact & Visit Invitation */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 pb-6">
        <Reveal>
          <div className="vintage-frame bg-[#FDFBF7] px-6 sm:px-12 py-12 sm:py-16 text-center">
          <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
            Visit &amp; Correspondence
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
            The Sanctuary Doors Stand Open to You
          </h2>
          <OrnateDivider className="mt-5" />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#5A493D] max-w-4xl mx-auto">
            <div className="flex flex-col items-center">
              <MapPin className="w-5 h-5 text-[#A68341]" aria-hidden="true" />
              <p className="mt-2 font-semibold text-[#2A1F18]">Sanctuary Address</p>
              <p className="mt-1">
                {settings.address_line_1}
                <br />
                {settings.city}, {settings.state} {settings.postal_code}
              </p>
            </div>
            <div className="flex flex-col items-center">
              <Phone className="w-5 h-5 text-[#A68341]" aria-hidden="true" />
              <p className="mt-2 font-semibold text-[#2A1F18]">Parish Office</p>
              <a
                href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                className="mt-1 text-[#6B1D2A] hover:underline tabular-nums"
              >
                {settings.phone}
              </a>
              <p className="mt-0.5 text-xs text-[#766558]">{settings.office_hours}</p>
            </div>
            <div className="flex flex-col items-center">
              <Mail className="w-5 h-5 text-[#A68341]" aria-hidden="true" />
              <p className="mt-2 font-semibold text-[#2A1F18]">Electronic Mail</p>
              <a
                href={`mailto:${settings.email}`}
                className="mt-1 text-[#6B1D2A] hover:underline break-all"
              >
                {settings.email}
              </a>
            </div>
          </div>

          <div className="mt-9">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-7 py-3 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md whitespace-nowrap"
            >
              Directions, Map &amp; Parish Inquiry Form
            </Link>
          </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
