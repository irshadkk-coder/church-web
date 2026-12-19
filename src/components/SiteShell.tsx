'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { WPChurchSettings } from '../types/wordpress';
import { ParishMotionProvider } from './ParishMotion';
import { WordPressArchitectureModal } from './WordPressArchitectureModal';

interface SiteShellProps {
  settings: WPChurchSettings;
  children: React.ReactNode;
}

const PRIMARY_NAV_ITEMS = [
  { label: 'About', href: '/about' },
  { label: 'History', href: '/history' },
  { label: 'Ministries', href: '/ministries' },
  { label: 'News', href: '/news' },
  { label: 'Media', href: '/media' },
  { label: 'Downloads', href: '/downloads' },
] as const;

export function SiteShell({ settings, children }: SiteShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const churchName = settings.church_name || "St. Mary's Historic Parish";
  const phone = settings.phone || '+1 (617) 555-0184';
  const email = settings.email || 'office@stmaryshistoricparish.org';
  const addressLine = `${settings.address_line_1}, ${settings.city}, ${settings.state} ${settings.postal_code}`;

  const isActivePath = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <ParishMotionProvider>
      <div className="min-h-screen flex flex-col parchment-texture text-[#2A1F18]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#6B1D2A] focus:text-[#FDFBF7] focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to main content
      </a>

      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Three-Zone Top Bar Contract: Brand Wordmark — Concise Nav Links — Single Primary CTA */}
      <header className="sticky top-0 z-40 bg-[#FDFBF7]/95 backdrop-blur-sm border-b border-[#DDD2BE]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            href="/"
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#2A1F18] hover:text-[#6B1D2A] transition-colors whitespace-nowrap shrink-0"
          >
            {churchName}
          </Link>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-7"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-1 text-[15px] transition-colors duration-300 whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#6B1D2A] border-[#6B1D2A] font-medium'
                      : 'text-[#4A3B31] border-transparent hover:text-[#2A1F18] hover:border-[#A68341]/70'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action & Mobile Drawer Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-all duration-300 hover:-translate-y-px hover:shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A68341] focus-visible:ring-offset-2"
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-parish-nav"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#2A1F18] border border-[#DDD2BE] bg-[#F8F4EC] hover:bg-[#F1EADF] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-parish-nav"
              aria-label="Mobile Navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden bg-[#FDFBF7] border-t border-[#DDD2BE]"
            >
              <div className="px-6 py-4">
                <ul className="divide-y divide-[#EAE2D3]">
                  <li>
                    <Link
                      href="/"
                      className={`block py-3 text-base transition-colors ${
                        pathname === '/' ? 'text-[#6B1D2A] font-semibold' : 'text-[#2A1F18] hover:text-[#6B1D2A]'
                      }`}
                    >
                      Home
                    </Link>
                  </li>
                  {PRIMARY_NAV_ITEMS.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`block py-3 text-base transition-colors ${
                          isActivePath(item.href) ? 'text-[#6B1D2A] font-semibold' : 'text-[#2A1F18] hover:text-[#6B1D2A]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/contact"
                      className={`block py-3 text-base transition-colors ${
                        isActivePath('/contact')
                          ? 'text-[#6B1D2A] font-semibold'
                          : 'text-[#6B1D2A] font-medium'
                      }`}
                    >
                      Contact Us
                    </Link>
                  </li>
                </ul>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Classic Antique Parish Footer */}
      <footer className="bg-[#241B15] text-[#E6DDD0] border-t-4 border-[#A68341]/60 mt-20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
            {/* Heritage Summary */}
            <div className="lg:col-span-1">
              <Link
                href="/"
                className="font-display text-2xl font-semibold text-[#F8F4EC] tracking-tight"
              >
                {churchName}
              </Link>
              <p className="mt-3 text-sm italic text-[#D3C4AF] leading-relaxed">
                “{settings.motto}”
              </p>
              <p className="mt-4 text-xs text-[#BEB09D] leading-relaxed">
                Established {settings.founded_year} · {addressLine}
              </p>
            </div>

            {/* Parish Pages */}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F8F4EC] tracking-wide">
                Parish Directory
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D3C4AF]">
                <li>
                  <Link href="/" className="hover:text-[#F8F4EC] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#F8F4EC] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/history" className="hover:text-[#F8F4EC] transition-colors">
                    Church History
                  </Link>
                </li>
                <li>
                  <Link href="/ministries" className="hover:text-[#F8F4EC] transition-colors">
                    Ministries &amp; Activities
                  </Link>
                </li>
              </ul>
            </div>

            {/* Publications & Media */}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F8F4EC] tracking-wide">
                Worship &amp; Resources
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D3C4AF]">
                <li>
                  <Link href="/news" className="hover:text-[#F8F4EC] transition-colors">
                    News &amp; Announcements
                  </Link>
                </li>
                <li>
                  <Link href="/media" className="hover:text-[#F8F4EC] transition-colors">
                    Media &amp; Sermons
                  </Link>
                </li>
                <li>
                  <Link href="/downloads" className="hover:text-[#F8F4EC] transition-colors">
                    Downloads &amp; PDFs
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#F8F4EC] transition-colors">
                    Contact &amp; Directions
                  </Link>
                </li>
              </ul>
            </div>

            {/* Office & Social */}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F8F4EC] tracking-wide">
                Parish Office
              </h2>
              <div className="mt-4 space-y-2.5 text-sm text-[#D3C4AF]">
                <p>
                  <a
                    href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                    className="hover:text-[#F8F4EC] transition-colors tabular-nums"
                  >
                    {phone}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-[#F8F4EC] transition-colors break-all"
                  >
                    {email}
                  </a>
                </p>
                <p className="text-xs text-[#BEB09D]">{settings.office_hours}</p>
                <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#D8BE87]">
                  <a
                    href={settings.social_links.youtube || 'https://www.youtube.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F8F4EC] underline underline-offset-4 decoration-[#A68341]/50"
                  >
                    YouTube
                  </a>
                  <a
                    href={settings.social_links.facebook || 'https://www.facebook.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F8F4EC] underline underline-offset-4 decoration-[#A68341]/50"
                  >
                    Facebook
                  </a>
                  <a
                    href={settings.social_links.instagram || 'https://www.instagram.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F8F4EC] underline underline-offset-4 decoration-[#A68341]/50"
                  >
                    Instagram
                  </a>
                  <a
                    href={settings.social_links.podcast || 'https://podcasts.apple.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F8F4EC] underline underline-offset-4 decoration-[#A68341]/50"
                  >
                    Podcast
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-[#3B2E25] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#ADA08E]">
            <p>
              © {new Date().getFullYear()} {churchName}. All rights reserved.
            </p>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="text-[#D8BE87] hover:text-[#F8F4EC] underline underline-offset-4 decoration-[#A68341]/50 transition-colors"
            >
              WordPress CMS &amp; ISR Guide
            </button>
          </div>
        </div>
      </footer>

      <WordPressArchitectureModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      </div>
    </ParishMotionProvider>
  );
}
