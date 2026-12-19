'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface ArchivalImageProps {
  src?: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

export function ArchivalImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
  priority = false,
}: ArchivalImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`group ${className}`}>
      <div
        className={`relative overflow-hidden bg-[#EAE2D3] border border-[#D8CCB6] ${aspectClass}`}
      >
        {src && !failed ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            preload={priority}
            unoptimized={/^https?:\/\//i.test(src)}
            onError={() => setFailed(true)}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F1EADF] to-[#E5D9C3]">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              className="text-[#A68341] mb-2"
              aria-hidden="true"
            >
              <path
                d="M12 3V21M6 9H18"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display italic text-base text-[#5A493D]">{alt}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs italic text-[#766558] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
