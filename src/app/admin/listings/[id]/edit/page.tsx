"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { fetchAdminPropertyById } from "@/lib/data/admin";
import type { Property } from "@/lib/types/domain";
import { ListingForm } from "@/components/admin/listing-form";
import { Button } from "@/components/ui/button";

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const data = await fetchAdminPropertyById(id);
      if (!cancelled) {
        setProperty(data);
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-12 text-sm text-slate-500">
        Loading residence details...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-bold text-[#0F172A]">
          Residence not found
        </h1>
        <Link href="/admin/listings" className="mt-4 inline-block">
          <Button variant="outline">Back to Listings</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
          Edit Residence
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
          {property.title}
        </h1>
      </div>

      <ListingForm initialProperty={property} />
    </div>
  );
}
