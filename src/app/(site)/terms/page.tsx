import React from "react";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Legal
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Last updated: December 2026 • {SITE_CONFIG.fullBrandName}
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600">
          <h2 className="text-base font-bold text-[#0F172A]">
            1. Advisory Information &amp; Pricing
          </h2>
          <p>
            Property specifications, super built-up areas, society maintenance,
            and INR guide prices are curated for informational and viewing
            purposes. Final transaction terms are governed by registered sale or
            lease agreements under applicable RERA guidelines.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600">
          <h2 className="text-base font-bold text-[#0F172A]">
            2. EMI &amp; Financial Estimates
          </h2>
          <p>
            The Home Loan &amp; EMI Calculator provides indicative monthly
            outflow figures based on user-selected down payment, interest rate,
            and loan tenure. Actual bank sanction terms may vary.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600">
          <h2 className="text-base font-bold text-[#0F172A]">
            3. Advisory Contact
          </h2>
          <p>
            Questions regarding these terms may be directed to{" "}
            <span className="font-semibold text-[#0F172A]">
              {SITE_CONFIG.contactEmail}
            </span>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
