import React, { Suspense } from "react";
import type { Metadata } from "next";
import { fetchPropertySummariesFromDB } from "@/lib/data/server-repository";
import { ListingsExplorer } from "@/components/listings/listings-explorer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Explore Luxury Residences",
  description:
    "Filter luxury apartments, villas, and penthouses across Mumbai, Bengaluru, Gurugram, Hyderabad, and Goa with interactive map search.",
};

export default async function ListingsPage() {
  const initialProperties = await fetchPropertySummariesFromDB();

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
