import React from 'react';
import { parseWordPressBlocks, type InlineSegment } from '../lib/wpSanitizer';

interface RichWordPressContentProps {
  html: string;
  dropCap?: boolean;
  className?: string;
}

function renderInlineSegments(segments: InlineSegment[], keyPrefix: string): React.ReactNode {
  return segments.map((segment, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (segment.type === 'strong') {
      return (
        <strong key={key} className="font-semibold text-[#2A1F18]">
          {segment.text}
        </strong>
      );
    }
    if (segment.type === 'em') {
      return (
        <em key={key} className="italic">
          {segment.text}
        </em>
      );
    }
    if (segment.type === 'link') {
      const isExternal = /^https?:\/\//i.test(segment.href);
      return (
        <a
          key={key}
          href={segment.href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="text-[#6B1D2A] underline decoration-[#A68341]/60 underline-offset-4 hover:decoration-[#6B1D2A] transition-colors"
        >
          {segment.text}
        </a>
      );
    }
    return <React.Fragment key={key}>{segment.text}</React.Fragment>;
  });
}

export function RichWordPressContent({
  html,
  dropCap = false,
  className = '',
}: RichWordPressContentProps) {
  const blocks = parseWordPressBlocks(html);
  let hasAppliedDropCap = false;

  return (
    <div className={`space-y-5 text-[17px] leading-[1.8] text-[#3F3128] ${className}`}>
      {blocks.map((block, index) => {
        const key = `wp-block-${index}`;

        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h2
                key={key}
                className="font-display text-3xl font-semibold text-[#2A1F18] pt-4 first:pt-0 tracking-tight"
              >
                {block.text}
              </h2>
            );
          }
          return (
            <h3
              key={key}
              className="font-display text-2xl font-semibold text-[#2A1F18] pt-3 tracking-tight"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === 'blockquote') {
          return (
            <figure
              key={key}
              className="my-8 py-6 px-4 sm:px-8 border-y border-[#D8CCB6] text-center"
            >
              <blockquote className="font-display italic text-2xl sm:text-[26px] leading-snug text-[#2A1F18]">
                “{block.text}”
              </blockquote>
            </figure>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={key}
              className={`space-y-2.5 pl-6 text-[#3F3128] ${
                block.ordered ? 'list-decimal' : 'list-disc marker:text-[#A68341]'
              }`}
            >
              {block.items.map((itemSegments, itemIdx) => (
                <li key={`${key}-li-${itemIdx}`} className="pl-1">
                  {renderInlineSegments(itemSegments, `${key}-li-${itemIdx}`)}
                </li>
              ))}
            </ListTag>
          );
        }

        const applyDropCapHere = dropCap && !hasAppliedDropCap;
        if (applyDropCapHere) {
          hasAppliedDropCap = true;
        }

        return (
          <p key={key} className={applyDropCapHere ? 'editorial-dropcap' : undefined}>
            {renderInlineSegments(block.segments, key)}
          </p>
        );
      })}
    </div>
  );
}
