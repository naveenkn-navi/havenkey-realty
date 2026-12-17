"use client";

import React, { useState } from "react";
import { ChevronDown, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    quote:
      "HavenKey's Worli desk arranged three private sea-facing viewings in a single afternoon and walked us through every RERA document before our token deposit.",
    author: "Siddharth & Meera Nair",
    residence: "Worli Sea Face, Mumbai",
  },
  {
    quote:
      "Relocating from Singapore to Bengaluru, the interactive map and live video walkthroughs let us shortlist our Indiranagar courtyard villa before we even landed.",
    author: "Vikramaditya Rao",
    residence: "HAL 2nd Stage, Bengaluru",
  },
  {
    quote:
      "Having transparent INR EMI projections alongside society maintenance and property tax figures made comparing DLF Phase 5 residences effortless.",
    author: "Kavita Singhania",
    residence: "DLF Phase 5, Gurugram",
  },
];

const FAQS = [
  {
    q: "Are all residences listed on HavenKey Realty RERA verified?",
    a: "Yes. Every active residence undergoes title, encumbrance, and state RERA registration verification (MahaRERA, Karnataka RERA, HARERA, TS RERA) before going live.",
  },
  {
    q: "Can NRIs schedule video walkthroughs and purchase residences?",
    a: "Yes. Our Private Client Desk supports live HD video walkthroughs across time zones, NRE/NRO banking coordination, and FEMA-compliant documentation.",
  },
  {
    q: "How accurate is the Home Loan & EMI Calculator?",
    a: "The calculator uses standard reducing-balance amortization in INR and pre-populates each residence's listed price, estimated annual property tax, and monthly society maintenance.",
  },
  {
    q: "How do I download or share a property summary with my family?",
    a: "Click 'Brochure / PDF' at the top of any residence page to generate a clean, branded 1-page specification sheet ready to print or save as a PDF.",
  },
  {
    q: "Is there any brokerage fee to schedule a private viewing?",
    a: "No. Private in-person and video walkthroughs with our RERA-registered advisors are complimentary and carry zero obligation.",
  },
];

export function TestimonialsAndFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="border-t border-slate-200 bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        {/* CLIENT TESTIMONIALS */}
        <div>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Client Stories
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
              Trusted by Discerning Homeowners
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <Quote className="h-6 w-6 text-[#2563EB]/30" />
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-[#0F172A]">{t.author}</p>
                  <p className="text-xs text-slate-500">{t.residence}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ ACCORDION */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Buyer Guidance
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-6 divide-y divide-slate-100">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#0F172A]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                        isOpen && "rotate-180 text-[#2563EB]"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
