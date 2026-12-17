import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Car,
  Check,
  ChevronRight,
  Compass,
  MapPin,
  Maximize2,
  ShieldCheck,
} from "lucide-react";
import {
  fetchPropertyBySlugFromDB,
  fetchSimilarPropertiesFromDB,
} from "@/lib/data/server-repository";
import {
  formatBHK,
  formatINR,
  formatINRFull,
  formatPricePerSqft,
  formatPropertyTypeLabel,
  formatSqft,
  formatStatusLabel,
} from "@/lib/format";
import { SITE_CONFIG } from "@/config/site";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { GalleryLightbox } from "@/components/properties/gallery-lightbox";
import { EMICalculator } from "@/components/properties/emi-calculator";
import { TourInquiryForm } from "@/components/properties/tour-inquiry-form";
import { PropertyActions } from "@/components/properties/property-actions";
import { PropertyCard } from "@/components/properties/property-card";
import { PropertyMap } from "@/components/map/property-map";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await fetchPropertyBySlugFromDB(slug);
  if (!property) {
    return { title: "Residence Not Found" };
  }
  return {
    title: `${property.title} | ${property.city}`,
    description: property.description.slice(0, 155),
  };
}

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await fetchPropertyBySlugFromDB(slug);

  if (!property) {
    notFound();
  }

  const similarProperties = await fetchSimilarPropertiesFromDB(property, 3);

  return (
    <div className="bg-[#F8FAFC] pb-24 lg:pb-16 print:bg-white print:pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 print:px-0 print:pt-0">
        {/* PRINT-ONLY BRANDED BROCHURE HEADER */}
        <div className="hidden print:flex items-center justify-between border-b-2 border-[#0F172A] pb-4 mb-6">
          <BrandLogo variant="light" />
          <div className="text-right text-xs text-slate-600">
            <p className="font-bold text-[#0F172A]">{SITE_CONFIG.contactPhone}</p>
            <p>{SITE_CONFIG.contactEmail}</p>
            <p>
              Advisor: {property.agent.fullName} (RERA: {property.agent.reraId})
            </p>
          </div>
        </div>

        {/* TOP BREADCRUMBS & ACTIONS */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link href="/" className="hover:text-[#0F172A]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/listings" className="hover:text-[#0F172A]">
              Listings
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/listings?city=${encodeURIComponent(property.city)}`}
              className="hover:text-[#0F172A]"
            >
              {property.city}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="truncate max-w-[180px] sm:max-w-xs font-semibold text-[#0F172A]">
              {property.neighborhood}
            </span>
          </nav>

          <PropertyActions
            propertyId={property.id}
            propertySlug={property.slug}
            propertyTitle={property.title}
          />
        </div>

        {/* BENTO PHOTO GALLERY + LIGHTBOX */}
        <GalleryLightbox images={property.images} title={property.title} />

        {/* 12-COLUMN MAIN CONTENT */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT 8 COLUMNS */}
          <div className="space-y-8 lg:col-span-8">
            {/* Property Header Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={property.listingType === "sale" ? "default" : "accent"}
                >
                  {property.listingType === "sale" ? "For Sale" : "For Rent"}
                </Badge>
                <Badge
                  variant={
                    property.status === "active"
                      ? "success"
                      : property.status === "pending"
                        ? "warning"
                        : "muted"
                  }
                >
                  {formatStatusLabel(property.status)}
                </Badge>
                <Badge variant="outline">
                  {formatPropertyTypeLabel(property.propertyType)}
                </Badge>
                {property.reraApproved && (
                  <Badge variant="success" className="gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    RERA Approved
                  </Badge>
                )}
              </div>

              <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0F172A]">
                    {property.title}
                  </h1>
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                    <MapPin className="h-4 w-4 shrink-0 text-[#2563EB]" />
                    {property.addressLine}, {property.neighborhood},{" "}
                    {property.city} – {property.pinCode}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                    {formatINR(property.price, property.listingType)}
                  </p>
                  {property.listingType === "sale" && (
                    <p className="mt-1 text-xs font-semibold text-slate-500 tabular-nums">
                      {formatPricePerSqft(property.price, property.sqft)}
                    </p>
                  )}
                </div>
              </div>

              {/* Key Stats Strip */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">
                <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] p-3">
                  <BedDouble className="h-5 w-5 text-[#2563EB]" />
                  <div>
                    <p className="text-xs text-slate-500">Configuration</p>
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatBHK(property.bedrooms, property.propertyType)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] p-3">
                  <Bath className="h-5 w-5 text-[#2563EB]" />
                  <div>
                    <p className="text-xs text-slate-500">Bathrooms</p>
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {property.bathrooms} Baths
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] p-3">
                  <Maximize2 className="h-5 w-5 text-[#2563EB]" />
                  <div>
                    <p className="text-xs text-slate-500">Super Area</p>
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatSqft(property.sqft)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] p-3">
                  <Car className="h-5 w-5 text-[#2563EB]" />
                  <div>
                    <p className="text-xs text-slate-500">Parking</p>
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {property.parkingSpaces} Covered
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* About & Highlights */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#0F172A]">
                About This Residence
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                {property.description}
              </p>

              {property.highlights.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Key Highlights
                  </h3>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {property.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm font-medium text-slate-700"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Facts & Amenities */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Facts, Specifications &amp; Amenities
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                {[
                  {
                    icon: Building2,
                    label: "Property Type",
                    value: formatPropertyTypeLabel(property.propertyType),
                  },
                  {
                    icon: Calendar,
                    label: "Year Built",
                    value: String(property.yearBuilt),
                  },
                  {
                    icon: Compass,
                    label: "Facing",
                    value: property.facing,
                  },
                  {
                    icon: HomeIconLabel,
                    label: "Furnishing",
                    value: property.furnishing,
                  },
                  ...(property.lotSqft
                    ? [
                        {
                          icon: Maximize2,
                          label: "Plot Area",
                          value: formatSqft(property.lotSqft),
                        },
                      ]
                    : []),
                  ...(property.maintenanceMonthly > 0
                    ? [
                        {
                          icon: ShieldCheck,
                          label: "Society Maintenance",
                          value: `${formatINRFull(property.maintenanceMonthly)} / mo`,
                        },
                      ]
                    : []),
                ].map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-3"
                  >
                    <span className="text-slate-500">{fact.label}</span>
                    <span className="font-semibold text-[#0F172A] tabular-nums">
                      {fact.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Amenities &amp; Lifestyle
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <Check className="h-3.5 w-3.5 text-[#2563EB]" />
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Interactive EMI Calculator */}
            <div className="print:hidden">
              <EMICalculator
                propertyPrice={property.price}
                annualPropertyTax={property.propertyTaxAnnual}
                monthlyMaintenance={property.maintenanceMonthly}
                listingType={property.listingType}
              />
            </div>

            {/* Location & Neighborhood Map */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Location &amp; Neighborhood
                  </h2>
                  <p className="text-xs text-slate-500">
                    {property.neighborhood}, {property.city}, {property.state}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums">
                  {property.latitude.toFixed(4)}° N,{" "}
                  {property.longitude.toFixed(4)}° E
                </span>
              </div>

              <div className="mt-4 h-72 sm:h-80 w-full overflow-hidden rounded-xl border border-slate-200">
                <PropertyMap
                  properties={[property]}
                  singlePropertyMode={true}
                />
              </div>
            </section>
          </div>

          {/* RIGHT 4 COLUMNS — STICKY TOUR INQUIRY */}
          <div className="lg:col-span-4 print:hidden">
            <div className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto rounded-2xl">
              <TourInquiryForm
                propertyId={property.id}
                propertySlug={property.slug}
                propertyTitle={property.title}
                agent={property.agent}
              />
            </div>
          </div>
        </div>

        {/* SIMILAR RESIDENCES */}
        {similarProperties.length > 0 && (
          <section className="mt-14 border-t border-slate-200 pt-10 print:hidden">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A]">
                Similar Residences You May Like
              </h2>
              <Link
                href="/listings"
                className="text-sm font-semibold text-[#2563EB] hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similarProperties.map((sim) => (
                <PropertyCard key={sim.id} property={sim} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-slate-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden print:hidden">
        <div>
          <p className="text-[11px] font-medium text-slate-500">
            {property.listingType === "sale" ? "Guide Price" : "Monthly Lease"}
          </p>
          <p className="text-lg font-bold text-[#0F172A] tabular-nums">
            {formatINR(property.price, property.listingType)}
          </p>
        </div>
        <a
          href="#tour-inquiry"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1D4ED8]"
        >
          Schedule Tour
        </a>
      </div>
    </div>
  );
}

function HomeIconLabel() {
  return null;
}
