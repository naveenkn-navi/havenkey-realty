"use client";

import dynamic from "next/dynamic";

const LocationPickerInner = dynamic(
  () => import("@/components/map/location-picker-inner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500">
        Loading coordinate picker...
      </div>
    ),
  }
);

export function LocationPickerMap(props: {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}) {
  return (
    <div className="relative isolate z-0">
      <LocationPickerInner {...props} />
    </div>
  );
}
