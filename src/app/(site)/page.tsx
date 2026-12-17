import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building,
  Calculator,
  CalendarCheck,
  Compass,
  Home,
  MapPin,
  ShieldCheck,
  Trees,
} from "lucide-react";
import { getCityCountsFromList } from "@/lib/data/repository";
import { fetchPropertySummariesFromDB } from "@/lib/data/server-repository";
import { CITY_SUMMARIES } from "@/lib/data/properties";
import { PropertyCard } from "@/components/properties/property-card";
import { HeroSearch } from "@/components/home/hero-search";
import { TestimonialsAndFaq } from "@/components/home/testimonials-faq";
import { Button } from "@/components/ui/button";

const PROPERTY_STYLES = [
  {
    type: "penthouse",
    label: "Sky Penthouses",
    desc: "Double-height decks & panoramic views",
    icon: Building,
  },
  {
    type: "villa",
    label: "Private Villas",
    desc: "Courtyard pools & gated sanctuaries",
    icon: Trees,
  },
  {
    type: "apartment",
    label: "Luxury Apartments",
    desc: "Boutique single-floor residences",
    icon: Home,
  },
  {
    type: "independent_house",
    label: "Heritage Bungalows",
    desc: "Freehold avenues & manicured lawns",
    icon: ShieldCheck,
  },
];

export const revalidate = 300;

export default async function HomePage() {
  const allProperties = await fetchPropertySummariesFromDB();
  const featured = allProperties
    .filter((p) => p.isFeatured && p.status !== "sold")
    .slice(0, 6);
  const cityCounts = getCityCountsFromList(allProperties);

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0F172A] text-white">
        <Image
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85"
          alt="Luxury contemporary Indian residence"
          fill
          priority
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/80 via-[#0F172A]/65 to-[#0F172A]/95" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-200 backdrop-blur-sm">
            Curated Indian Luxury Real Estate
          </span>

          <h1 className="font-display mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Find a Residence Worth Calling Home
          </h1>

          <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-200 leading-relaxed">
            Explore RERA-verified sea-facing penthouses, architectural villas,
            and executive leases across Mumbai, Bengaluru, Gurugram, Hyderabad,
            and Goa.
          </p>

          <div className="mt-8 w-full flex justify-center">
            <HeroSearch />
          </div>

          {/* Quick City Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">Popular:</span>
            {["Mumbai", "Bengaluru", "Gurugram", "Hyderabad", "Goa"].map(
              (city) => (
                <Link
                  key={city}
                  href={`/listings?city=${encodeURIComponent(city)}`}
                  prefetch={false}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-medium text-white hover:bg-white/20 transition-colors"
                >
                  {city}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* TRUST METRICS BAR */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { value: "₹1,240+ Cr", label: "Closed Private Advisory Volume" },
            {
              value: `${allProperties.length} Curated`,
              label: "Verified Luxury Residences",
            },
            { value: "98.4%", label: "Client Satisfaction Score" },
            { value: "< 2 Hours", label: "Dedicated Advisor Response" },
          ].map((stat) => (
            <div key={stat.label} className="text-center lg:text-left">
              <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED RESIDENCES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Handpicked Portfolio
            </p>
            <h2 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Featured Residences
            </h2>
          </div>
          <Link href="/listings">
            <Button variant="outline" className="gap-2">
              View All Residences
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* BROWSE BY PROPERTY STYLE */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Architectural Styles
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
              Browse by Residence Type
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROPERTY_STYLES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.type}
                  href={`/listings?propertyType=${item.type}`}
                  prefetch={false}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 transition-all hover:border-[#2563EB] hover:bg-white hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-white group-hover:bg-[#2563EB] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-5">
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center justify-between">
                      {item.label}
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-[#2563EB] transition-all" />
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* PREMIER INDIAN MARKETS */}
      <section
        id="cities"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Premier Neighborhoods
            </p>
            <h2 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Explore by City
            </h2>
          </div>
          <Link
            href="/listings"
            className="text-sm font-semibold text-[#2563EB] hover:underline"
          >
            Open Interactive Map →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CITY_SUMMARIES.map((item) => (
            <Link
              key={item.city}
              href={`/listings?city=${encodeURIComponent(item.city)}`}
              prefetch={false}
              className="group relative h-60 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm"
            >
              <Image
                src={item.imageUrl}
                alt={item.city}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">{item.city}</h3>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm tabular-nums">
                    {cityCounts[item.city] ?? 0} Listings
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-200">{item.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BUYER EXPERIENCE & TOOLS */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: "Split-Screen Map Discovery",
                desc: "Compare neighborhoods visually with interactive ₹ price-pill pins, live hover sync, and exact property coordinates.",
              },
              {
                icon: Calculator,
                title: "Transparent INR EMI Planner",
                desc: "Every residence includes an interactive home-loan EMI breakdown factoring down payment, interest rate, property tax, and maintenance.",
              },
              {
                icon: CalendarCheck,
                title: "Private In-Person & Video Tours",
                desc: "Book bespoke walkthroughs directly with RERA-registered luxury advisors at your preferred date and time slot.",
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Closing CTA Banner */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0F172A] p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                Ready to explore India&apos;s finest residences?
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Filter by BHK, budget in ₹ Lakhs/Crores, amenities, or explore
                directly on the live map.
              </p>
            </div>
            <Link href="/listings" className="shrink-0">
              <Button variant="accent" size="lg" className="gap-2">
                <MapPin className="h-4 w-4" />
                Launch Map Search
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <TestimonialsAndFaq />
    </div>
  );
}
