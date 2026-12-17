"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Columns2,
  LayoutGrid,
  ListFilter,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ALL_AMENITIES } from "@/lib/data/properties";
import { filterPropertiesFromList } from "@/lib/data/repository";
import { formatINR } from "@/lib/format";
import type {
  ListingType,
  Property,
  PropertyFilters,
  PropertyStatus,
  PropertyType,
  SortOption,
} from "@/lib/types/domain";
import { cn } from "@/lib/utils";
import { PropertyCard } from "@/components/properties/property-card";
import { PropertyMap } from "@/components/map/property-map";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";

type ViewMode = "split" | "grid" | "map";

const CITIES = [
  "Mumbai",
  "Bengaluru",
  "Gurugram",
  "Hyderabad",
  "Goa",
  "Pune",
  "Chennai",
  "New Delhi",
];

export function ListingsExplorer({
  initialProperties,
}: {
  initialProperties: Property[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [tabletShowMap, setTabletShowMap] = useState(false);
  const [mobileShowMap, setMobileShowMap] = useState(false);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const filterBarRef = useRef<HTMLDivElement>(null);
  const [stickyTopPx, setStickyTopPx] = useState(160);

  // Measure actual sticky filter bar height so Split View map aligns without hard-coded magic numbers
  useEffect(() => {
    const el = filterBarRef.current;
    if (!el) return;

    const updateHeight = () => {
      // Navbar (64px) + measured filter bar height
      setStickyTopPx(64 + el.getBoundingClientRect().height);
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    window.addEventListener("resize", updateHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  const filters: PropertyFilters = useMemo(() => {
    const minPrice = Number(searchParams.get("minPrice"));
    const maxPrice = Number(searchParams.get("maxPrice"));
    const minBhk = Number(searchParams.get("minBhk"));
    const minSqft = Number(searchParams.get("minSqft"));
    const amenitiesParam = searchParams.get("amenities");

    return {
      query: searchParams.get("query") ?? "",
      city: searchParams.get("city") ?? "all",
      listingType:
        (searchParams.get("listingType") as ListingType | "all") ?? "all",
      propertyType:
        (searchParams.get("propertyType") as PropertyType | "all") ?? "all",
      status: (searchParams.get("status") as PropertyStatus | "all") ?? "all",
      minPrice: Number.isFinite(minPrice) && minPrice > 0 ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
      minBhk: Number.isFinite(minBhk) && minBhk > 0 ? minBhk : undefined,
      minSqft: Number.isFinite(minSqft) && minSqft > 0 ? minSqft : undefined,
      amenities: amenitiesParam ? amenitiesParam.split(",").filter(Boolean) : [],
      sort: (searchParams.get("sort") as SortOption) ?? "featured",
    };
  }, [searchParams]);

  const results = useMemo(
    () => filterPropertiesFromList(initialProperties, filters),
    [initialProperties, filters]
  );

  const updateParam = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    const qs = params.toString();
    router.replace(qs ? `/listings?${qs}` : "/listings", { scroll: false });
  };

  const toggleAmenity = (amenity: string) => {
    const current = filters.amenities ?? [];
    const next = current.includes(amenity)
      ? current.filter((a) => a !== amenity)
      : [...current, amenity];
    updateParam({
      amenities: next.length > 0 ? next.join(",") : undefined,
    });
  };

  const clearAllFilters = () => {
    router.replace("/listings", { scroll: false });
  };

  const activeFilterCount =
    (filters.query ? 1 : 0) +
    (filters.city && filters.city !== "all" ? 1 : 0) +
    (filters.listingType && filters.listingType !== "all" ? 1 : 0) +
    (filters.propertyType && filters.propertyType !== "all" ? 1 : 0) +
    (filters.status && filters.status !== "all" ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.minBhk ? 1 : 0) +
    (filters.minSqft ? 1 : 0) +
    (filters.amenities?.length ?? 0);

  return (
    <div
      className="flex flex-col min-h-[calc(100dvh-4rem)] bg-[#F8FAFC]"
      style={{ ["--filters-h" as string]: `${stickyTopPx}px` }}
    >
      {/* STICKY FILTER BAR */}
      <div
        ref={filterBarRef}
        className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6">
          {/* Row 1: Search + Desktop Inline Filters + Filters Sheet Trigger */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.query ?? ""}
                onChange={(e) =>
                  updateParam({ query: e.target.value || undefined })
                }
                placeholder="Search city, locality, or project..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => updateParam({ query: undefined })}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Buy / Rent / All Pills (Desktop & Tablet) */}
            <div className="hidden md:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(
                [
                  { value: "all", label: "All" },
                  { value: "sale", label: "Buy" },
                  { value: "rent", label: "Rent" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    updateParam({
                      listingType: opt.value === "all" ? undefined : opt.value,
                      minPrice: undefined,
                      maxPrice: undefined,
                    })
                  }
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    (filters.listingType ?? "all") === opt.value
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* City Select (Desktop & Tablet) */}
            <select
              value={filters.city ?? "all"}
              onChange={(e) => updateParam({ city: e.target.value })}
              aria-label="Filter by city"
              className="hidden md:block h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* BHK Select (Desktop lg+) */}
            <select
              value={filters.minBhk ? String(filters.minBhk) : "all"}
              onChange={(e) =>
                updateParam({
                  minBhk: e.target.value === "all" ? undefined : e.target.value,
                })
              }
              aria-label="Minimum BHK"
              className="hidden lg:block h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">Any BHK</option>
              <option value="2">2+ BHK</option>
              <option value="3">3+ BHK</option>
              <option value="4">4+ BHK</option>
              <option value="5">5+ BHK</option>
            </select>

            {/* Filters Sheet Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMoreFiltersOpen(true)}
              className="h-10 gap-1.5 rounded-lg text-xs shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2563EB] px-1.5 text-[10px] font-bold text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            {/* Desktop & Tablet Sort + View Switcher */}
            <div className="hidden md:flex ml-auto items-center gap-2">
              <select
                value={filters.sort ?? "featured"}
                onChange={(e) => updateParam({ sort: e.target.value })}
                aria-label="Sort listings"
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-[#2563EB] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="sqft_desc">Largest Area (Sq. Ft.)</option>
                <option value="newest">Newest Listed</option>
              </select>

              {/* Tablet (md to <lg): Grid / Map switcher */}
              <div className="flex lg:hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setTabletShowMap(false)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    !tabletShowMap
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setTabletShowMap(true)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    tabletShowMap
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  Map
                </button>
              </div>

              {/* Desktop (lg+): Split / Grid / Map switcher */}
              <div className="hidden lg:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                {(
                  [
                    { id: "split", label: "Split", icon: Columns2 },
                    { id: "grid", label: "Grid", icon: LayoutGrid },
                    { id: "map", label: "Map", icon: MapIcon },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                        viewMode === mode.id
                          ? "bg-[#0F172A] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Row 2: Horizontal Scrollable Quick Chips (All/Buy/Rent + Sort) */}
          <div className="mt-2.5 flex md:hidden items-center gap-2 overflow-x-auto pb-0.5">
            <div className="flex shrink-0 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(
                [
                  { value: "all", label: "All" },
                  { value: "sale", label: "Buy" },
                  { value: "rent", label: "Rent" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    updateParam({
                      listingType: opt.value === "all" ? undefined : opt.value,
                      minPrice: undefined,
                      maxPrice: undefined,
                    })
                  }
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer",
                    (filters.listingType ?? "all") === opt.value
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              value={filters.sort ?? "featured"}
              onChange={(e) => updateParam({ sort: e.target.value })}
              aria-label="Sort listings"
              className="h-8 shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="sqft_desc">Largest Area</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          {/* Results Summary & Reset */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-medium text-slate-600 tabular-nums">
              Showing{" "}
              <span className="font-bold text-[#0F172A]">{results.length}</span>{" "}
              {results.length === 1 ? "residence" : "residences"}
              {filters.city && filters.city !== "all"
                ? ` in ${filters.city}`
                : " across India"}
            </p>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset all filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="mx-auto w-full max-w-[1600px] flex-1">
        {results.length === 0 ? (
          <div className="mx-auto my-16 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <ListFilter className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
              No matching residences found
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Try widening your budget, clearing amenity filters, or exploring
              all cities.
            </p>
            <Button
              variant="accent"
              className="mt-5"
              onClick={clearAllFilters}
            >
              Reset All Filters
            </Button>
          </div>
        ) : (
          <>
            {/* MOBILE (< md): 1-col Cards OR Full Map */}
            <div className="md:hidden">
              {mobileShowMap ? (
                <div
                  style={{ height: "calc(100dvh - var(--filters-h))" }}
                  className="w-full"
                >
                  <PropertyMap
                    properties={results}
                    highlightedId={highlightedId}
                    onSelectProperty={(id) => setHighlightedId(id)}
                  />
                </div>
              ) : (
                <div className="px-4 py-5 pb-24 space-y-5">
                  {results.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              )}
            </div>

            {/* TABLET (md to < lg): 2-col Grid OR Full Map */}
            <div className="hidden md:block lg:hidden">
              {tabletShowMap ? (
                <div
                  style={{ height: "calc(100dvh - var(--filters-h))" }}
                  className="w-full"
                >
                  <PropertyMap
                    properties={results}
                    highlightedId={highlightedId}
                    onSelectProperty={(id) => setHighlightedId(id)}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-5 px-6 py-6">
                  {results.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              )}
            </div>

            {/* DESKTOP (lg+): Split / Grid / Map */}
            <div className="hidden lg:block">
              {viewMode === "split" && (
                <div className="grid grid-cols-12">
                  <div className="col-span-7 px-6 py-6">
                    <div className="grid grid-cols-2 gap-5">
                      {results.map((property) => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          isHighlighted={highlightedId === property.id}
                          onMouseEnter={() => setHighlightedId(property.id)}
                          onMouseLeave={() => setHighlightedId(null)}
                        />
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      top: "var(--filters-h)",
                      height: "calc(100dvh - var(--filters-h))",
                    }}
                    className="col-span-5 sticky border-l border-slate-200 bg-slate-100"
                  >
                    <PropertyMap
                      properties={results}
                      highlightedId={highlightedId}
                      onSelectProperty={(id) => setHighlightedId(id)}
                    />
                  </div>
                </div>
              )}

              {viewMode === "grid" && (
                <div className="grid grid-cols-3 gap-6 px-6 py-6">
                  {results.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              )}

              {viewMode === "map" && (
                <div
                  style={{ height: "calc(100dvh - var(--filters-h))" }}
                  className="w-full"
                >
                  <PropertyMap
                    properties={results}
                    highlightedId={highlightedId}
                    onSelectProperty={(id) => setHighlightedId(id)}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* MOBILE FLOATING MAP / LIST TOGGLE (< md) — positioned above customer bottom tab bar */}
      {results.length > 0 && (
        <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2 md:hidden">
          <button
            type="button"
            onClick={() => setMobileShowMap((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-white shadow-xl hover:bg-[#1E293B] cursor-pointer"
          >
            {mobileShowMap ? (
              <>
                <LayoutGrid className="h-4 w-4 text-[#60A5FA]" />
                Show List ({results.length})
              </>
            ) : (
              <>
                <MapIcon className="h-4 w-4 text-[#60A5FA]" />
                Show Map
              </>
            )}
          </button>
        </div>
      )}

      {/* MORE FILTERS BOTTOM SHEET / DRAWER */}
      <Drawer
        open={moreFiltersOpen}
        onClose={() => setMoreFiltersOpen(false)}
        title="Refine Residence Search"
        side="bottom"
      >
        <div className="p-6 space-y-5">
          {/* City */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              City
            </label>
            <select
              value={filters.city ?? "all"}
              onChange={(e) => updateParam({ city: e.target.value })}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
            >
              <option value="all">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Property Type & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Property Type
              </label>
              <select
                value={filters.propertyType ?? "all"}
                onChange={(e) => updateParam({ propertyType: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
              >
                <option value="all">All Types</option>
                <option value="apartment">Luxury Apartment</option>
                <option value="penthouse">Penthouse</option>
                <option value="villa">Private Villa</option>
                <option value="independent_house">Independent Bungalow</option>
                <option value="townhouse">Townhouse</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Availability Status
              </label>
              <select
                value={filters.status ?? "all"}
                onChange={(e) => updateParam({ status: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
              >
                <option value="all">All Statuses</option>
                <option value="active">Available</option>
                <option value="pending">Under Offer</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          </div>

          {/* BHK & Minimum Area */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Minimum Bedrooms (BHK)
              </label>
              <div className="mt-1.5 flex gap-1.5">
                {[
                  { label: "Any", value: undefined },
                  { label: "2+", value: "2" },
                  { label: "3+", value: "3" },
                  { label: "4+", value: "4" },
                  { label: "5+", value: "5" },
                ].map((opt) => {
                  const active =
                    (filters.minBhk ? String(filters.minBhk) : undefined) ===
                    opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => updateParam({ minBhk: opt.value })}
                      className={cn(
                        "flex-1 min-h-[40px] rounded-lg border py-2 text-xs font-semibold cursor-pointer",
                        active
                          ? "border-[#0F172A] bg-[#0F172A] text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Minimum Area (Sq. Ft.)
              </label>
              <select
                value={filters.minSqft ? String(filters.minSqft) : "all"}
                onChange={(e) =>
                  updateParam({
                    minSqft:
                      e.target.value === "all" ? undefined : e.target.value,
                  })
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
              >
                <option value="all">Any Size</option>
                <option value="2000">2,000+ Sq. Ft.</option>
                <option value="3000">3,000+ Sq. Ft.</option>
                <option value="4000">4,000+ Sq. Ft.</option>
                <option value="5000">5,000+ Sq. Ft.</option>
              </select>
            </div>
          </div>

          {/* Budget Range */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Max Budget{" "}
              {filters.maxPrice
                ? `(${formatINR(filters.maxPrice, filters.listingType === "rent" ? "rent" : undefined)})`
                : ""}
            </label>
            <select
              value={filters.maxPrice ? String(filters.maxPrice) : "all"}
              onChange={(e) =>
                updateParam({
                  maxPrice:
                    e.target.value === "all" ? undefined : e.target.value,
                })
              }
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
            >
              <option value="all">No Maximum</option>
              {filters.listingType === "rent" ? (
                <>
                  <option value="150000">Up to ₹1.50 L/mo</option>
                  <option value="250000">Up to ₹2.50 L/mo</option>
                  <option value="350000">Up to ₹3.50 L/mo</option>
                </>
              ) : (
                <>
                  <option value="40000000">Up to ₹4.00 Cr</option>
                  <option value="70000000">Up to ₹7.00 Cr</option>
                  <option value="100000000">Up to ₹10.00 Cr</option>
                  <option value="150000000">Up to ₹15.00 Cr</option>
                </>
              )}
            </select>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Amenities
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALL_AMENITIES.map((amenity) => {
                const selected = filters.amenities?.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={cn(
                      "min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                      selected
                        ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Clear all
            </button>
            <Button
              variant="accent"
              onClick={() => setMoreFiltersOpen(false)}
              className="min-h-[44px]"
            >
              Show {results.length} Residences
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
