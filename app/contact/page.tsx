import React from 'react';
import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { getChurchSettings } from '../../src/lib/wordpress';
import { PageHeader } from '../../src/components/ParishOrnament';
import { SanctuaryMap } from '../../src/components/SanctuaryMap';
import { ContactInquiryForm } from '../../src/components/ContactInquiryForm';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Contact Us & Directions',
  description:
    "Find St. Mary's Historic Parish on Google Maps, view parish office hours and Sunday service times, or write to our clergy and parish office.",
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const settings = await getChurchSettings();

  return (
    <div>
      <PageHeader
        kicker="Visit & Correspondence"
        title="Contact Us & Directions"
        subtitle="Whether you are planning your first Sunday visit, requesting prayer, or inquiring about parish sacraments, our office is glad to hear from you."
      />

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Contact Details & Worship Summary */}
          <div className="lg:col-span-5 bg-[#FDFBF7] border border-[#DDD2BE] p-7 sm:p-9 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">Parish Office</p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#2A1F18]">
                  {settings.church_name}
                </h2>
              </div>

              <dl className="space-y-5 text-sm text-[#5A493D]">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#A68341] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#2A1F18]">Sanctuary Address</dt>
                    <dd className="mt-0.5 leading-relaxed">
                      {settings.address_line_1}
                      <br />
                      {settings.address_line_2}
                      <br />
                      {settings.city}, {settings.state} {settings.postal_code}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#A68341] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#2A1F18]">Telephone</dt>
                    <dd className="mt-0.5">
                      <a
                        href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                        className="text-[#6B1D2A] hover:underline tabular-nums"
                      >
                        {settings.phone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#A68341] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#2A1F18]">Electronic Mail</dt>
                    <dd className="mt-0.5">
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-[#6B1D2A] hover:underline break-all"
                      >
                        {settings.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#A68341] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#2A1F18]">Parish Office Hours</dt>
                    <dd className="mt-0.5">{settings.office_hours}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="pt-6 border-t border-[#EAE2D3]">
              <p className="text-xs tracking-[0.18em] uppercase text-[#766558]">
                Lord&apos;s Day Worship
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#3F3128]">
                {settings.worship_schedule.map((item) => (
                  <li key={`${item.day}-${item.time}`} className="flex justify-between gap-4">
                    <span>{item.serviceName}</span>
                    <span className="font-mono text-xs text-[#6B1D2A] tabular-nums whitespace-nowrap shrink-0">
                      {item.day} {item.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ContactInquiryForm />
        </div>

        <div className="pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">
                Directions &amp; Neighbourhood
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#2A1F18]">
                Sanctuary Location &amp; Map
              </h2>
            </div>
            <p className="text-xs text-[#766558]">
              Step-free entrance via the North Cloister Garden
            </p>
          </div>
          <SanctuaryMap settings={settings} />
        </div>
      </section>
    </div>
  );
}
