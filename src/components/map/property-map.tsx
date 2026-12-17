"use client";

import dynamic from "next/dynamic";
import type { Property } from "@/lib/types/domain";

const LeafletMapInner = dynamic(
  () => import("@/components/map/leaflet-map-inner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-sm font-medium text-slate-500">
        Loading interactive map...
      </div>
    ),
  }
);

interface PropertyMapProps {
  properties: Property[];
  highlightedId?: string | null;
  onSelectProperty?: (id: string) => void;
  singlePropertyMode?: boolean;
  heightClass?: string;
}

export function PropertyMap(props: PropertyMapProps) {
  return (
    <div className="relative isolate z-0 h-full w-full">
      <LeafletMapInner {...props} />
    </div>
  );
}
