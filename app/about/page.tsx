import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPageBySlug } from '../../src/lib/wordpress';
import { ArchivalImage, OrnateDivider, PageHeader } from '../../src/components/ParishOrnament';
import { RichWordPressContent } from '../../src/components/RichWordPressContent';
import { EmptyState } from '../../src/components/StatusViews';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'About Us',
  description:
    "Learn about the mission, historic liturgical confession, clergy leadership, and Sunday worship schedule of St. Mary's Historic Parish.",
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const page = await getPageBySlug('about-us');

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20">
        <EmptyState
          title="About Us Content Unavailable"
          description="Our parish overview is currently being updated in WordPress. Please check back shortly."
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        kicker={page.subtitle || 'About Our Parish'}
        title={page.title}
        subtitle={page.excerpt}
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 max-w-prose">
            <RichWordPressContent html={page.contentHtml} dropCap />
          </div>
          <aside className="lg:col-span-5 space-y-8">
            <div className="vintage-frame p-4 bg-[#FDFBF7]">
              <ArchivalImage
                src={page.featuredImageUrl}
                alt="Historic stone exterior and west oak doors of St. Mary's Parish"
                caption={page.featuredImageCaption}
                aspectClass="aspect-[4/3]"
              />
            </div>

            {page.worshipSchedule.length > 0 && (
              <div className="bg-[#FDFBF7] border border-[#DDD2BE] p-6 sm:p-7">
                <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">
                  Weekly Liturgies
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#2A1F18]">
                  Order of Regular Services
                </h2>
                <dl className="mt-5 divide-y divide-[#EAE2D3] text-sm">
                  {page.worshipSchedule.map((service) => (
                    <div
                      key={`${service.day}-${service.time}`}
                      className="py-3.5 first:pt-0 last:pb-0"
                    >
                      <dt className="flex items-baseline justify-between gap-4">
                        <span className="font-semibold text-[#2A1F18]">{service.serviceName}</span>
                        <span className="text-xs font-mono tabular-nums text-[#6B1D2A] shrink-0">
                          {service.day} · {service.time}
                        </span>
                      </dt>
                      <dd className="mt-1 text-xs text-[#5A493D] leading-relaxed">
                        {service.notes}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </aside>
        </div>
      </section>

      {page.coreBeliefs.length > 0 && (
        <section className="bg-[#F1EADF] border-y border-[#DDD2BE] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
                Confession &amp; Vocation
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
                Four Pillars of Our Common Life
              </h2>
              <OrnateDivider className="mt-5" />
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {page.coreBeliefs.map((pillar) => (
                <article
                  key={pillar.numeral}
                  className="bg-[#FDFBF7] border border-[#DDD2BE] p-7 sm:p-8"
                >
                  <span className="font-display text-3xl font-semibold text-[#A68341]">
                    {pillar.numeral}.
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#2A1F18]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#5A493D] leading-relaxed">
                    {pillar.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {page.clergyLeadership.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DDD2BE]">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#766558]">
                Pastoral Care &amp; Governance
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2A1F18]">
                Clergy, Music &amp; Vestry Leadership
              </h2>
            </div>
            <Link
              href="/contact"
              className="text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/60"
            >
              Contact the Parish Office
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {page.clergyLeadership.map((member) => (
              <article key={member.name} className="bg-[#FDFBF7] border border-[#DDD2BE] p-7">
                <div className="text-xs text-[#766558] flex flex-wrap items-center gap-x-2">
                  <span className="text-[#6B1D2A] font-medium">{member.role}</span>
                  <span aria-hidden="true">·</span>
                  <span>{member.tenure}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#2A1F18]">
                  {member.name}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-[#5A493D] leading-relaxed">
                  {member.bio}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
