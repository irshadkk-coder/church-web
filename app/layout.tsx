import React from 'react';
import type { Metadata } from 'next';
import { Cormorant_Garamond, IBM_Plex_Mono, Newsreader } from 'next/font/google';
import './globals.css';
import { getChurchSettings } from '../src/lib/wordpress';
import { SiteShell } from '../src/components/SiteShell';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
});

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || 'http://localhost:3000';
  try {
    return new URL(raw.startsWith('http') ? raw : `https://${raw}`);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: "St. Mary's Historic Parish – Est. 1884 | Worship, Heritage & Fellowship",
    template: "%s | St. Mary's Historic Parish",
  },
  description:
    "Welcome to St. Mary's Historic Parish, a classic liturgical congregation rooted in scripture, reverent worship, and neighborhood care since 1884.",
  openGraph: {
    type: 'website',
    siteName: "St. Mary's Historic Parish",
    title: "St. Mary's Historic Parish – Est. 1884 | Worship, Heritage & Fellowship",
    description:
      "Welcome to St. Mary's Historic Parish, a classic liturgical congregation rooted in scripture, reverent worship, and neighborhood care since 1884.",
    images: [
      {
        url: '/images/church_hero_sanctuary_1797320733421.webp',
        alt: "St. Mary's Historic Parish Sanctuary",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "St. Mary's Historic Parish – Est. 1884",
    description:
      "Explore Sunday worship times, parish history, ministries, recorded sermons, and parish publications at St. Mary's Historic Parish.",
    images: ['/images/church_hero_sanctuary_1797320733421.webp'],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getChurchSettings();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: settings.church_name,
    foundingDate: String(settings.founded_year),
    description:
      'A historic parish church dedicated to reverent worship, biblical teaching, sacred music, and neighborhood care since 1884.',
    telephone: settings.phone,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address_line_1,
      addressLocality: settings.city,
      addressRegion: settings.state,
      postalCode: settings.postal_code,
      addressCountry: 'US',
    },
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${newsreader.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-[#F8F4EC] text-[#2A1F18] antialiased selection:bg-[#6B1D2A]/15 selection:text-[#6B1D2A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteShell settings={settings}>{children}</SiteShell>
      </body>
    </html>
  );
}
