"use client";

import dynamic from "next/dynamic";

const MapLoader = dynamic(() => import("./EventMapInner").then((m) => m.EventMapInner), {
  ssr: false,
  loading: () => (
    <div className="aspect-video w-full animate-pulse rounded bg-muted" />
  ),
});

export const EventMap = ({
  region,
  fullAddress,
  lat,
  lng,
}: {
  region: string;
  fullAddress: string | null;
  lat: number | null;
  lng: number | null;
}) => {
  return (
    <MapLoader
      region={region}
      fullAddress={fullAddress}
      lat={lat}
      lng={lng}
      apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? ""}
    />
  );
};
