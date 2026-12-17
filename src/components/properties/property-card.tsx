"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Bath, BedDouble, Heart, MapPin, Maximize2, Sparkles } from "lucide-react";
import type { Property } from "@/lib/types/domain";
import {
  formatBHK,
  formatINR,
  formatPropertyTypeLabel,
  formatSqft,
  formatStatusLabel,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Badge } from "@/components/ui/badge";

interface PropertyCardProps {
  property: Property;
  isHighlighted?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  compact?: boolean;
}

export function PropertyCard({
  property,
  isHighlighted = false,
  onMouseEnter,
  onMouseLeave,
  compact = false,
}: PropertyCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(property.id) || isFavorite(property.slug);
  const coverImage =
    property.images.find((img) => img.isPrimary)?.url ?? property.images[0]?.url;

  return (
    <article
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200",
        isHighlighted
          ? "border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-lg"
          : "border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md"
      )}
    >
      {/* Image Container */}
      <Link
        href={`/properties/${property.slug}`}
        prefetch={false}
        className={cn(
          "relative block w-full overflow-hidden bg-slate-100",
          compact ? "aspect-[16/10]" : "aspect-[16/10]"
        )}
      >
        {coverImage && (
          <Image
            src={coverImage}
            alt={property.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-slate-950/20" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge
            variant={property.listingType === "sale" ? "default" : "accent"}
            className="shadow-sm"
          >
            {property.listingType === "sale" ? "For Sale" : "For Rent"}
          </Badge>
          {property.isFeatured && property.status === "active" && (
            <Badge className="bg-white/95 text-[#0F172A] border border-slate-200 gap-1 shadow-sm">
              <Sparkles className="h-3 w-3 text-[#2563EB]" />
              Featured
            </Badge>
          )}
          {property.status !== "active" && (
            <Badge
              variant={property.status === "pending" ? "warning" : "muted"}
              className="shadow-sm"
            >
              {formatStatusLabel(property.status)}
            </Badge>
          )}
        </div>

        {/* Bottom Left Type Pill */}
        <div className="absolute bottom-3 left-3">
          <span className="rounded-md bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            {formatPropertyTypeLabel(property.propertyType)}
          </span>
        </div>
      </Link>

      {/* Save Favorite Button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(property.id, property.title, property.slug);
        }}
        aria-label={saved ? "Remove from saved homes" : "Save home"}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur-sm transition-transform hover:scale-105 hover:bg-white cursor-pointer"
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-colors",
            saved ? "fill-rose-500 text-rose-500" : "text-slate-700"
          )}
        />
      </button>

      {/* Card Body */}
      <Link
        href={`/properties/${property.slug}`}
        prefetch={false}
        className="flex flex-1 flex-col justify-between p-4 sm:p-5"
      >
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-bold tracking-tight text-[#0F172A] tabular-nums">
              {formatINR(property.price, property.listingType)}
            </p>
            {property.reraApproved && (
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80">
                RERA
              </span>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-[#2563EB] transition-colors">
            {property.title}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            <span className="truncate">
              {property.neighborhood}, {property.city}
            </span>
          </p>
        </div>

        {/* Specs Row */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-700 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-slate-400" />
            {formatBHK(property.bedrooms, property.propertyType)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-3.5 w-3.5 text-slate-400" />
            {property.bathrooms} Baths
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
            {formatSqft(property.sqft)}
          </span>
        </div>
      </Link>
    </article>
  );
}
