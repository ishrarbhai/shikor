"use client";

import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";

export const EventMapInner = ({
  region,
  fullAddress,
  lat,
  lng,
  apiKey,
}: {
  region: string;
  fullAddress: string | null;
  lat: number | null;
  lng: number | null;
  apiKey: string;
}) => {
  if (!apiKey) {
    return (
      <div className="rounded border border-dashed border-border p-3 text-xs text-muted">
        📍 {region}
        {fullAddress && <p className="mt-1">{fullAddress}</p>}
        <p className="mt-1">(Set NEXT_PUBLIC_GOOGLE_MAPS_KEY to enable the map)</p>
      </div>
    );
  }

  const position = lat != null && lng != null ? { lat, lng } : { lat: 23.8, lng: 90.4 }; // fallback to Dhaka
  return (
    <APIProvider apiKey={apiKey}>
      <div className="h-64 w-full overflow-hidden rounded">
        <Map
          mapId="shikor-event-map"
          defaultCenter={position}
          defaultZoom={fullAddress ? 14 : 9}
          disableDefaultUI
        >
          <AdvancedMarker position={position}>
            <Pin background={fullAddress ? "#22a06b" : "#888"} />
          </AdvancedMarker>
        </Map>
      </div>
      <p className="mt-2 text-xs text-muted">
        {fullAddress ? `Pin: ${fullAddress}` : `Region only: ${region}`}
      </p>
    </APIProvider>
  );
};
