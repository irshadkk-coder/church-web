'use client';

import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import type { WPChurchSettings } from '../types/wordpress';

interface SanctuaryMapProps {
  settings: WPChurchSettings;
}

const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

function SanctuaryMarkerWithInfo({ settings }: SanctuaryMapProps) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.coordinates.lat},${settings.coordinates.lng}`
  )}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={settings.coordinates}
        title={settings.church_name}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#6B1D2A"
          borderColor="#4E131D"
          glyphColor="#F8F4EC"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#2A1F18] font-serif">
            <p className="font-display text-lg font-semibold leading-tight text-[#2A1F18]">
              {settings.church_name}
            </p>
            <p className="mt-1 text-xs text-[#5A493D] leading-relaxed">
              {settings.address_line_1}, {settings.city}, {settings.state}{' '}
              {settings.postal_code}
            </p>
            <p className="mt-1.5 text-xs text-[#766558]">
              Sunday Worship: 8:00 AM, 10:30 AM &amp; 5:00 PM
            </p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2A] hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function SanctuaryMap({ settings }: SanctuaryMapProps) {
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.address_line_1}, ${settings.city}, ${settings.state} ${settings.postal_code}`
  )}`;

  if (!MAPS_API_KEY) {
    return (
      <div className="h-[400px] bg-[#F1EADF] border border-[#DDD2BE] flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-8 h-8 text-[#6B1D2A]" aria-hidden="true" />
        <h3 className="mt-3 font-display text-2xl font-semibold text-[#2A1F18]">
          {settings.church_name}
        </h3>
        <p className="mt-2 text-sm text-[#5A493D] max-w-sm">
          {settings.address_line_1}, {settings.address_line_2}, {settings.city},{' '}
          {settings.state} {settings.postal_code}
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] transition-colors"
        >
          View Directions on Google Maps
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="border border-[#DDD2BE] bg-[#FDFBF7]">
      <div className="h-[400px] w-full">
        <APIProvider
          apiKey={MAPS_API_KEY}
          libraries={['marker']}
          language="en"
          region="US"
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={settings.coordinates}
            defaultZoom={15}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            <SanctuaryMarkerWithInfo settings={settings} />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="px-5 py-3.5 border-t border-[#EAE2D3] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A493D]">
        <span>
          {settings.address_line_1}, {settings.city}, {settings.state} {settings.postal_code}
        </span>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#6B1D2A] hover:text-[#4E131D] underline underline-offset-4 decoration-[#A68341]/50 whitespace-nowrap"
        >
          Get Directions
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
