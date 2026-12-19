import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getNewsArticleBySlug, getNewsArticles } from '../../../src/lib/wordpress';
import { formatParishDate } from '../../../src/lib/wpSanitizer';
import { ArchivalImage, OrnateDivider } from '../../../src/components/ParishOrnament';
import { RichWordPressContent } from '../../../src/components/RichWordPressContent';

export const revalidate = 60;

export async function generateStaticParams() {
  const articles = await getNewsArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsArticleBySlug(slug);

  if (!article) {
    return {
      title: 'Announcement Not Found',
      description: "The requested parish announcement could not be found at St. Mary's Historic Parish.",
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/news/${article.slug}` },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      modifiedTime: article.modifiedAt,
      images: article.featuredImageUrl ? [{ url: article.featuredImageUrl, alt: article.title }] : undefined,
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getNewsArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <article className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
      <Link
        href="/news"
        className="inline-flex items-center gap-2 text-sm text-[#5A493D] hover:text-[#6B1D2A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to News &amp; Announcements
      </Link>

      <header className="mt-8 text-center">
        <div className="text-xs text-[#766558] flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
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

        <h1 className="mt-4 font-display text-4xl sm:text-5xl font-semibold text-[#2A1F18] leading-tight">
          {article.title}
        </h1>

        <p className="mt-4 text-sm text-[#5A493D]">
          By <span className="font-medium text-[#2A1F18]">{article.authorName}</span>,{' '}
          {article.authorRole}
        </p>

        <OrnateDivider className="mt-7" />
      </header>

      {article.featuredImageUrl && (
        <div className="mt-10 vintage-frame p-3 sm:p-4 bg-[#FDFBF7]">
          <ArchivalImage
            src={article.featuredImageUrl}
            alt={article.title}
            caption={article.featuredImageCaption}
            aspectClass="aspect-[16/9]"
          />
        </div>
      )}

      <div className="mt-10 max-w-prose mx-auto">
        <RichWordPressContent html={article.contentHtml} dropCap />
      </div>

      <footer className="mt-14 pt-8 border-t border-[#DDD2BE] flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/news"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6B1D2A] hover:text-[#4E131D]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          All Parish News &amp; Notices
        </Link>
        <Link
          href="/contact"
          className="text-sm text-[#5A493D] hover:text-[#2A1F18] underline underline-offset-4 decoration-[#A68341]/60"
        >
          Questions? Contact the Parish Office
        </Link>
      </footer>
    </article>
  );
}
