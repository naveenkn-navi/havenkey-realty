"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import type { ListingType, PropertyType } from "@/lib/types/domain";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function HeroSearch() {
  const router = useRouter();
  const [listingType, setListingType] = useState<ListingType>("sale");
  const [query, setQuery] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType | "all">("all");
  const [budget, setBudget] = useState("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("listingType", listingType);
    if (query.trim()) params.set("query", query.trim());
    if (propertyType !== "all") params.set("propertyType", propertyType);

    if (budget !== "all") {
      const [min, max] = budget.split("-");
      if (min) params.set("minPrice", min);
      if (max) params.set("maxPrice", max);
    }

    router.push(`/listings?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl rounded-2xl border border-white/20 bg-white/95 p-3 sm:p-4 shadow-2xl backdrop-blur-md">
      {/* Buy / Rent Switch */}
      <div className="mb-3 flex items-center gap-2">
        {(
          [
            { value: "sale", label: "Buy Residence" },
            { value: "rent", label: "Executive Rent" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setListingType(tab.value);
              setBudget("all");
            }}
            className={cn(
              "rounded-lg px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              listingType === tab.value
                ? "bg-[#0F172A] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Row: 1-col mobile, 2-col tablet (md), 12-col desktop (lg) */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-12"
      >
        <div className="relative md:col-span-2 lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City, neighborhood (e.g., Worli, Indiranagar)"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-1 lg:col-span-3">
          <select
            value={propertyType}
            onChange={(e) =>
              setPropertyType(e.target.value as PropertyType | "all")
            }
            aria-label="Property type"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="all">All Property Types</option>
            <option value="apartment">Luxury Apartment</option>
            <option value="penthouse">Sky Penthouse</option>
            <option value="villa">Private Villa</option>
            <option value="independent_house">Independent Bungalow</option>
            <option value="townhouse">Townhouse</option>
          </select>
        </div>

        <div className="md:col-span-1 lg:col-span-2">
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            aria-label="Budget range"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="all">Any Budget</option>
            {listingType === "sale" ? (
              <>
                <option value="0-50000000">Up to ₹5 Cr</option>
                <option value="50000000-100000000">₹5 Cr – ₹10 Cr</option>
                <option value="100000000-250000000">₹10 Cr+</option>
              </>
            ) : (
              <>
                <option value="0-175000">Up to ₹1.75 L/mo</option>
                <option value="175000-250000">₹1.75 L – ₹2.5 L/mo</option>
                <option value="250000-1000000">₹2.5 L+/mo</option>
              </>
            )}
          </select>
        </div>

        <div className="md:col-span-2 lg:col-span-2">
          <Button
            type="submit"
            variant="accent"
            className="h-12 w-full rounded-xl text-sm font-semibold"
          >
            <SlidersHorizontal className="h-4 w-4 sm:hidden" />
            Search
          </Button>
        </div>
      </form>
    </div>
  );
}
