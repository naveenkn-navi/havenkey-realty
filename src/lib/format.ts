import type { ListingType, PropertyStatus, PropertyType } from "@/lib/types/domain";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

/**
 * Formats an INR amount into Indian Lakhs (L) or Crores (Cr).
 * Example: 18500000 -> "₹1.85 Cr", 8500000 -> "₹85.00 L", 75000 -> "₹75,000"
 */
export function formatINR(amount: number, listingType?: ListingType): string {
  const suffix = listingType === "rent" ? "/mo" : "";

  if (amount >= 10_000_000) {
    const crores = amount / 10_000_000;
    const formatted = crores % 1 === 0 ? crores.toFixed(1) : crores.toFixed(2);
    return `₹${formatted} Cr${suffix}`;
  }

  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    const formatted =
      listingType === "rent"
        ? lakhs.toFixed(2).replace(/\.00$/, "")
        : lakhs.toFixed(2);
    return `₹${formatted} L${suffix}`;
  }

  return `₹${inrFormatter.format(amount)}${suffix}`;
}

/**
 * Compact INR format for map price pins (e.g. "₹4.85 Cr", "₹92 L", "₹1.4 L/mo").
 */
export function formatINRCompact(amount: number, listingType?: ListingType): string {
  const suffix = listingType === "rent" ? "/mo" : "";

  if (amount >= 10_000_000) {
    const crores = amount / 10_000_000;
    return `₹${Number(crores.toFixed(2))} Cr${suffix}`;
  }

  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    return `₹${Number(lakhs.toFixed(1))} L${suffix}`;
  }

  return `₹${Math.round(amount / 1000)}K${suffix}`;
}

/**
 * Full comma-separated INR string (e.g. "₹4,85,00,000").
 */
export function formatINRFull(amount: number): string {
  return `₹${inrFormatter.format(Math.round(amount))}`;
}

export function formatBHK(bedrooms: number, propertyType?: PropertyType): string {
  if (propertyType === "plot" || bedrooms === 0) {
    return "Residential Plot";
  }
  return `${bedrooms} BHK`;
}

export function formatSqft(sqft: number): string {
  return `${inrFormatter.format(sqft)} Sq. Ft.`;
}

export function formatPricePerSqft(price: number, sqft: number): string {
  if (!sqft) return "—";
  return `₹${inrFormatter.format(Math.round(price / sqft))} / Sq. Ft.`;
}

export function formatPropertyTypeLabel(type: PropertyType): string {
  const labels: Record<PropertyType, string> = {
    apartment: "Luxury Apartment",
    villa: "Private Villa",
    penthouse: "Penthouse",
    independent_house: "Independent Bungalow",
    townhouse: "Townhouse",
    plot: "Land / Plot",
  };
  return labels[type];
}

export function formatStatusLabel(status: PropertyStatus): string {
  const labels: Record<PropertyStatus, string> = {
    active: "Available",
    pending: "Under Offer",
    sold: "Sold",
  };
  return labels[status];
}
