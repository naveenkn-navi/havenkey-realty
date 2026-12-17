import React from "react";
import { ListingForm } from "@/components/admin/listing-form";

export default function NewListingPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
          Inventory CRM
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
          Add New Residence
        </h1>
      </div>

      <ListingForm />
    </div>
  );
}
