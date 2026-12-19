import React from 'react';
import type { WPChurchSettings } from '../types/wordpress';

interface WorshipScheduleCarouselProps {
  schedule: WPChurchSettings['worship_schedule'];
}

function ScheduleTrack({
  items,
  isDuplicate = false,
}: {
  items: WPChurchSettings['worship_schedule'];
  isDuplicate?: boolean;
}) {
  return (
    <div
      className="flex items-center shrink-0 whitespace-nowrap"
      aria-hidden={isDuplicate ? 'true' : undefined}
    >
      {items.map((item, idx) => (
        <div
          key={`${isDuplicate ? 'dup' : 'main'}-${item.day}-${item.time}-${idx}`}
          className="flex items-center shrink-0"
        >
          <div className="flex items-baseline gap-2.5 sm:gap-3 px-6 sm:px-9">
            <span className="text-xs tracking-[0.15em] uppercase text-[#766558] tabular-nums">
              {item.day} · {item.time}
            </span>
            <span className="text-[#CBBBA0]" aria-hidden="true">
              —
            </span>
            <span className="font-display text-lg sm:text-xl font-semibold text-[#2A1F18]">
              {item.serviceName}
            </span>
          </div>
          <span
            className="text-[10px] text-[#A68341]/80 select-none shrink-0"
            aria-hidden="true"
          >
            ✦
          </span>
        </div>
      ))}
    </div>
  );
}

export function WorshipScheduleCarousel({ schedule }: WorshipScheduleCarouselProps) {
  if (schedule.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Weekly Worship Schedule Summary"
      className="bg-[#FDFBF7] border-b border-[#DDD2BE] overflow-hidden"
    >
      <div className="py-4 sm:py-5 overflow-hidden">
        <div className="worship-marquee-track">
          <ScheduleTrack items={schedule} />
          <ScheduleTrack items={schedule} isDuplicate />
        </div>
      </div>
    </section>
  );
}
