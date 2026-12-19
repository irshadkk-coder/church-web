'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Play, ExternalLink } from 'lucide-react';
import { buildYouTubeEmbedUrl, formatParishDate } from '../lib/wpSanitizer';
import type { ChurchVideo } from '../types/wordpress';

interface YouTubeEmbedPlayerProps {
  video: ChurchVideo;
  autoReveal?: boolean;
  posterImage?: string;
}

export function YouTubeEmbedPlayer({
  video,
  autoReveal = false,
  posterImage = '/images/church_choir_organ_1797320730206.webp',
}: YouTubeEmbedPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(autoReveal);
  const [clickedToPlay, setClickedToPlay] = useState(false);
  const embedUrl = buildYouTubeEmbedUrl(video.youtubeId, { autoplay: clickedToPlay });

  const handlePlay = () => {
    setClickedToPlay(true);
    setIsPlaying(true);
  };

  return (
    <article className="w-full bg-[#FDFBF7] border border-[#DDD2BE] flex flex-col hover:border-[#B9A483] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(42,31,24,0.14)] transition-all duration-300">
      <div className="relative aspect-video bg-[#221913] overflow-hidden border-b border-[#DDD2BE]">
        {isPlaying && embedUrl ? (
          <iframe
            src={embedUrl}
            title={video.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play video: ${video.title}`}
            className="group relative w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A68341]"
          >
            <Image
              src={posterImage}
              alt={video.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized={/^https?:\/\//i.test(posterImage)}
              className="object-cover opacity-80 group-hover:opacity-90 group-hover:scale-[1.03] transition-all duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1510]/85 via-[#1E1510]/35 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="w-16 h-16 rounded-full bg-[#6B1D2A]/95 border border-[#D8BE87]/70 flex items-center justify-center text-[#FDFBF7] shadow-md group-hover:bg-[#4E131D] transition-colors">
                <Play className="w-6 h-6 ml-0.5 fill-current" aria-hidden="true" />
              </span>
            </div>
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#F4ECDC]">
              <span className="truncate pr-3">{video.series}</span>
              <span className="font-mono tabular-nums shrink-0">{video.duration}</span>
            </div>
          </button>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="text-xs text-[#766558] flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{video.series}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatParishDate(video.recordedDate)}</span>
          {video.scriptureReference && (
            <>
              <span aria-hidden="true">·</span>
              <span>{video.scriptureReference}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-display text-2xl font-semibold text-[#2A1F18] leading-snug">
          {video.title}
        </h3>

        <p className="mt-2 text-sm text-[#5A493D] leading-relaxed flex-1">
          {video.description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#EAE2D3] flex items-center justify-between gap-4 text-xs">
          <span className="text-[#5A493D] font-medium truncate">{video.speaker}</span>
          <a
            href={video.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#6B1D2A] hover:text-[#4E131D] font-medium whitespace-nowrap shrink-0 underline underline-offset-4 decoration-[#A68341]/50"
          >
            Watch on YouTube
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
