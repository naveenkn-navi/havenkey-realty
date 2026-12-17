import React from "react";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Legal
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Last updated: December 2026 • {SITE_CONFIG.fullBrandName}
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600">
          <h2 className="text-base font-bold text-[#0F172A]">
            1. Information We Collect
          </h2>
          <p>
            When you create a buyer account, save residences, schedule a private
            viewing, or submit a contact inquiry, we collect your name, email
            address, phone number, and viewing preferences strictly to coordinate
            your property advisory requests.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600">
          <h2 className="text-base font-bold text-[#0F172A]">
            2. Data Protection &amp; Row Level Security
          </h2>
          <p>
            All account records, saved favorites, and tour requests are stored
            in PostgreSQL with strict Row Level Security (RLS) policies so
            clients can access only their own saved homes and tour history.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600">
          <h2 className="text-base font-bold text-[#0F172A]">
            3. Contact Our Privacy Desk
          </h2>
          <p>
            For data deletion or privacy requests, reach us at{" "}
            <span className="font-semibold text-[#0F172A]">
              {SITE_CONFIG.contactEmail}
            </span>{" "}
            or {SITE_CONFIG.contactPhone}.
          </p>
        </section>
      </div>
    </div>
  );
}
