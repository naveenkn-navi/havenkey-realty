import React from "react";
import Link from "next/link";
import { Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-sm">
        <Building2 className="h-7 w-7 text-[#60A5FA]" />
      </div>
      <h1 className="font-display mt-5 text-4xl font-semibold text-[#0F172A]">
        Residence Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The property or page you are looking for may have been sold, removed,
        or moved to a new address.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href="/">
          <Button variant="outline" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Home
          </Button>
        </Link>
        <Link href="/listings">
          <Button variant="accent">Explore All Residences</Button>
        </Link>
      </div>
    </div>
  );
}
