'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cmsApi, type IsrConfigOverview } from '../services/cmsApi';

interface WordPressArchitectureModalProps {
  open: boolean;
  onClose: () => void;
}

export function WordPressArchitectureModal({
  open,
  onClose,
}: WordPressArchitectureModalProps) {
  const [config, setConfig] = useState<IsrConfigOverview | null>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    cmsApi
      .getIsrConfig(controller.signal)
      .then(setConfig)
      .catch(() => {
        // non-blocking documentation view
      });
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wp-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1611]/65 p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#FDFBF7] border border-[#CBBBA0] shadow-xl p-6 sm:p-10 text-[#2A1F18]">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#DDD2BE]">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">
              Technical Reference
            </p>
            <h2
              id="wp-guide-title"
              className="mt-1 font-display text-3xl font-semibold text-[#2A1F18]"
            >
              WordPress Headless CMS &amp; ISR Workflow
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WordPress CMS Guide"
            className="p-2 text-[#5A493D] hover:text-[#2A1F18] hover:bg-[#F1EADF] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-7 text-sm leading-relaxed text-[#3F3128]">
          <section>
            <h3 className="font-display text-xl font-semibold text-[#2A1F18]">
              1. WordPress Content Structure &amp; REST API Exposure
            </h3>
            <p className="mt-2">
              All parish content is managed exclusively inside the standard WordPress Admin
              Dashboard—no custom admin panel is built into this frontend. Configure{' '}
              <code className="font-mono text-xs bg-[#F1EADF] px-1.5 py-0.5">
                WORDPRESS_API_URL
              </code>{' '}
              in your environment to point to your live WordPress site&apos;s{' '}
              <code className="font-mono text-xs bg-[#F1EADF] px-1.5 py-0.5">
                /wp-json/wp/v2
              </code>{' '}
              endpoint.
            </p>
            <div className="mt-3 border border-[#DDD2BE] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F1EADF] border-b border-[#DDD2BE] text-[#2A1F18]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Parish Content</th>
                    <th className="py-2.5 px-3 font-semibold">WordPress Type</th>
                    <th className="py-2.5 px-3 font-semibold">REST Endpoint</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE2D3]">
                  <tr>
                    <td className="py-2 px-3">Home, About Us, History</td>
                    <td className="py-2 px-3">WordPress Pages + ACF</td>
                    <td className="py-2 px-3 font-mono">/wp-json/wp/v2/pages</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">News &amp; Announcements</td>
                    <td className="py-2 px-3">WordPress Posts &amp; Categories</td>
                    <td className="py-2 px-3 font-mono">/wp-json/wp/v2/posts</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">YouTube Sermons &amp; Choir</td>
                    <td className="py-2 px-3">CPT (show_in_rest =&gt; true)</td>
                    <td className="py-2 px-3 font-mono">/wp-json/wp/v2/church_video</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">PDF Publications &amp; Bulletins</td>
                    <td className="py-2 px-3">CPT (show_in_rest =&gt; true)</td>
                    <td className="py-2 px-3 font-mono">/wp-json/wp/v2/church_pdf</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Events &amp; Ministries</td>
                    <td className="py-2 px-3">CPTs (show_in_rest =&gt; true)</td>
                    <td className="py-2 px-3 font-mono">/wp-json/wp/v2/church_event</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Contact &amp; Worship Hours</td>
                    <td className="py-2 px-3">Custom REST Route</td>
                    <td className="py-2 px-3 font-mono">/wp-json/parish/v1/settings</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2.5 text-xs text-[#5A493D]">
              Required WordPress setup: Custom Post Types and ACF field groups are not exposed
              automatically. Install the bundled{' '}
              <code className="font-mono">wordpress-config/parish-headless-cms.php</code>{' '}
              must-use plugin (which sets <code className="font-mono">show_in_rest =&gt; true</code>)
              and enable &ldquo;Show in REST API&rdquo; on each ACF field group.
            </p>
          </section>

          <section>
            <h3 className="font-display text-xl font-semibold text-[#2A1F18]">
              2. Next.js Incremental Static Regeneration (ISR) &amp; On-Demand Revalidation
            </h3>
            <p className="mt-2">
              Every WordPress REST request runs on the server via Next.js App Router Server
              Components using native{' '}
              <code className="font-mono text-xs bg-[#F1EADF] px-1.5 py-0.5">
                fetch(..., &#123; next: &#123; revalidate, tags &#125; &#125;)
              </code>{' '}
              with domain tags (<code className="font-mono text-xs">pages</code>,{' '}
              <code className="font-mono text-xs">news</code>,{' '}
              <code className="font-mono text-xs">media</code>,{' '}
              <code className="font-mono text-xs">downloads</code>,{' '}
              <code className="font-mono text-xs">settings</code>). When an administrator edits a
              post, uploads a PDF, or adds a YouTube link in WordPress, updates refresh
              automatically on the ISR schedule—or immediately when WordPress fires a webhook to{' '}
              <code className="font-mono text-xs bg-[#F1EADF] px-1.5 py-0.5">
                POST /api/revalidate
              </code>{' '}
              (<code className="font-mono text-xs">app/api/revalidate/route.ts</code>) with the{' '}
              <code className="font-mono text-xs">x-revalidation-secret</code> header.
            </p>
            {config && (
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F4EC] border border-[#DDD2BE] p-4 text-xs">
                <div>
                  <dt className="text-[#766558]">Active Source</dt>
                  <dd className="mt-1 font-mono font-medium text-[#2A1F18]">
                    {config.source === 'external-wordpress' ? 'External WP' : 'Local WP Demo'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#766558]">News Interval</dt>
                  <dd className="mt-1 font-mono tabular-nums font-medium text-[#2A1F18]">
                    {config.intervals.news}s
                  </dd>
                </div>
                <div>
                  <dt className="text-[#766558]">Pages Interval</dt>
                  <dd className="mt-1 font-mono tabular-nums font-medium text-[#2A1F18]">
                    {config.intervals.pages}s
                  </dd>
                </div>
                <div>
                  <dt className="text-[#766558]">Media / PDFs</dt>
                  <dd className="mt-1 font-mono tabular-nums font-medium text-[#2A1F18]">
                    {config.intervals.media}s
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </div>

        <div className="mt-8 pt-4 border-t border-[#DDD2BE] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
}
