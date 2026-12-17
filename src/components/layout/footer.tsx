import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { BrandLogo } from "@/components/layout/brand-logo";

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo variant="dark" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {SITE_CONFIG.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300 border border-slate-700">
              {SITE_CONFIG.reraBadgeText}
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
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact Advisory Desk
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
                      prefetch={false}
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
                <span>{SITE_CONFIG.officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span className="tabular-nums">{SITE_CONFIG.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>{SITE_CONFIG.contactEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.fullBrandName}. All rights
            reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-slate-300 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
