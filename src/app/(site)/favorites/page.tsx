"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, LogIn, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { getAllProperties } from "@/lib/data/repository";
import { createClient } from "@/lib/supabase/client";
import { mapDbPropertyToDomain, type DbPropertyRow } from "@/lib/data/supabase-mapper";
import type { Property } from "@/lib/types/domain";
import { PropertyCard } from "@/components/properties/property-card";
import { Button } from "@/components/ui/button";

export default function FavoritesPage() {
  const { user } = useAuth();
  const { favoriteIds } = useFavorites();
  const [dbProperties, setDbProperties] = useState<Property[] | null>(null);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const loadSaved = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("favorites")
        .select(
          `
          property_id,
          properties (
            *,
            property_images (*)
          )
        `
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!cancelled && !error && data) {
        const mapped = data
          .map((row: Record<string, unknown>) => row.properties as DbPropertyRow | null)
          .filter((p): p is DbPropertyRow => Boolean(p))
          .map(mapDbPropertyToDomain);
        setDbProperties(mapped);
      }
    };

    void loadSaved();
    return () => {
      cancelled = true;
    };
  }, [user, favoriteIds.length]);

  const seedProps = getAllProperties();
  const displayedProperties =
    user && dbProperties !== null
      ? dbProperties
      : seedProps.filter(
          (p) => favoriteIds.includes(p.id) || favoriteIds.includes(p.slug)
        );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Personal Shortlist
            </p>
            <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Saved Residences
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {user
                ? "Synced to your HavenKey account across all devices."
                : "Currently saved in this browser. Sign in to sync across devices."}
            </p>
          </div>

          {!user && (
            <Link href="/auth">
              <Button variant="outline" size="sm" className="gap-1.5">
                <LogIn className="h-3.5 w-3.5" />
                Sign In to Sync
              </Button>
            </Link>
          )}
        </div>

        {displayedProperties.length === 0 ? (
          <div className="mx-auto my-16 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <Heart className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
              Your shortlist is empty
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Tap the heart icon on any residence to compare favorites and book
              private viewings.
            </p>
            <Link href="/listings" className="mt-5 inline-block">
              <Button variant="accent" className="gap-2">
                Explore Residences
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
