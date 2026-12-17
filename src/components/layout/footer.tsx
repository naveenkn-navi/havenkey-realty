import React from "react";
import Link from "next/link";
import { Building2, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white">
                <Building2 className="h-5 w-5 text-[#60A5FA]" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-white leading-none">
                  HavenKey
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#60A5FA] mt-0.5">
                  Luxury Realty
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Curated luxury residences, sea-facing penthouses, and architectural
              villas across India&apos;s premier neighborhoods.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300 border border-slate-700">
              RERA Verified Advisory Desk
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Explore Properties
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/listings?listingType=sale"
                  className="hover:text-white transition-colors"
                >
                  Residences for Sale
                </Link>
              </li>
              <li>
                <Link
                  href="/listings?listingType=rent"
                  className="hover:text-white transition-colors"
                >
                  Executive Rentals
                </Link>
              </li>
              <li>
                <Link
                  href="/listings?propertyType=penthouse"
                  className="hover:text-white transition-colors"
                >
                  Sky Penthouses
                </Link>
              </li>
              <li>
                <Link
                  href="/listings?propertyType=villa"
                  className="hover:text-white transition-colors"
                >
                  Private Villas
                </Link>
              </li>
            </ul>
          </div>

          {/* Premier Markets */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Premier Markets
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {["Mumbai", "Bengaluru", "Gurugram", "Hyderabad", "Goa", "Pune"].map(
                (city) => (
                  <li key={city}>
                    <Link
                      href={`/listings?city=${encodeURIComponent(city)}`}
                      className="hover:text-white transition-colors"
                    >
                      {city} Luxury Homes
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Private Client Desk */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Private Client Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#60A5FA] mt-0.5" />
                <span>Maker Maxity, Bandra Kurla Complex, Mumbai 400051</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span className="tabular-nums">+91 22 4890 2200</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>concierge@havenkey.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} HavenKey Realty. All rights reserved.</p>
          <p>
            Portfolio Showcase • Next.js App Router, Tailwind CSS, Leaflet &amp;
            Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
