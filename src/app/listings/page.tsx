import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ListingsExplorer } from "@/components/listings/listings-explorer";

export const metadata: Metadata = {
  title: "Explore Luxury Residences",
  description:
    "Filter luxury apartments, villas, and penthouses across Mumbai, Bengaluru, Gurugram, Hyderabad, and Goa with interactive map search.",
};

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading residences...
        </div>
      }
    >
      <ListingsExplorer />
    </Suspense>
  );
}
