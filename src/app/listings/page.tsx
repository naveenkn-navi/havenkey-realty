import React, { Suspense } from "react";
import type { Metadata } from "next";
import { fetchAllPropertiesFromDB } from "@/lib/data/server-repository";
import { ListingsExplorer } from "@/components/listings/listings-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Luxury Residences",
  description:
    "Filter luxury apartments, villas, and penthouses across Mumbai, Bengaluru, Gurugram, Hyderabad, and Goa with interactive map search.",
};

export default async function ListingsPage() {
  const initialProperties = await fetchAllPropertiesFromDB();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading residences...
        </div>
      }
    >
      <ListingsExplorer initialProperties={initialProperties} />
    </Suspense>
  );
}
