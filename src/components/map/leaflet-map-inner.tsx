"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import type { Property } from "@/lib/types/domain";
import { formatBHK, formatINR, formatINRCompact, formatSqft } from "@/lib/format";

interface LeafletMapInnerProps {
  properties: Property[];
  highlightedId?: string | null;
  onSelectProperty?: (id: string) => void;
  singlePropertyMode?: boolean;
  heightClass?: string;
}

function FitBoundsController({
  properties,
  singlePropertyMode,
}: {
  properties: Property[];
  singlePropertyMode: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (properties.length === 0) return;

    if (singlePropertyMode || properties.length === 1) {
      const target = properties[0];
      map.setView([target.latitude, target.longitude], 14, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(
      properties.map((p) => [p.latitude, p.longitude] as [number, number])
    );
    map.fitBounds(bounds, { padding: [45, 45], maxZoom: 13 });
  }, [map, properties, singlePropertyMode]);

  return null;
}

export default function LeafletMapInner({
  properties,
  highlightedId = null,
  onSelectProperty,
  singlePropertyMode = false,
  heightClass = "h-full w-full",
}: LeafletMapInnerProps) {
  const defaultCenter: [number, number] = useMemo(() => {
    if (properties.length > 0) {
      return [properties[0].latitude, properties[0].longitude];
    }
    // Center of India fallback
    return [20.5937, 78.9629];
  }, [properties]);

  return (
    <div className={heightClass}>
      <MapContainer
        center={defaultCenter}
        zoom={singlePropertyMode ? 14 : 5}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <FitBoundsController
          properties={properties}
          singlePropertyMode={singlePropertyMode}
        />

        {properties.map((property) => {
          const isActive = highlightedId === property.id;
          const label = formatINRCompact(property.price, property.listingType);
          const icon = L.divIcon({
            className: "havenkey-price-marker",
            html: `<div class="havenkey-pill ${isActive ? "is-active" : ""} ${
              property.listingType === "rent" && !isActive ? "is-accent" : ""
            }">${label}</div>`,
            iconSize: [84, 28],
            iconAnchor: [42, 14],
          });

          const cover =
            property.images.find((i) => i.isPrimary)?.url ??
            property.images[0]?.url;

          return (
            <Marker
              key={property.id}
              position={[property.latitude, property.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectProperty?.(property.id),
              }}
            >
              <Popup>
                <div className="bg-white text-slate-900">
                  {cover && (
                    <div className="relative h-28 w-full overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cover}
                        alt={property.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatINR(property.price, property.listingType)}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-slate-800">
                      {property.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {property.neighborhood}, {property.city}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-600 tabular-nums">
                      {formatBHK(property.bedrooms, property.propertyType)} •{" "}
                      {property.bathrooms} Baths • {formatSqft(property.sqft)}
                    </p>
                    <Link
                      href={`/properties/${property.slug}`}
                      className="mt-2.5 block w-full rounded-lg bg-[#0F172A] py-1.5 text-center text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                    >
                      View Residence
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
