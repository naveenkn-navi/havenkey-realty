import { SEED_PROPERTIES } from "@/lib/data/properties";
import type { Property, PropertyFilters } from "@/lib/types/domain";

export function getAllProperties(): Property[] {
  return SEED_PROPERTIES;
}

export function getFeaturedProperties(limit = 6): Property[] {
  return SEED_PROPERTIES.filter((p) => p.isFeatured && p.status !== "sold").slice(
    0,
    limit
  );
}

export function getPropertyBySlug(slug: string): Property | undefined {
  return SEED_PROPERTIES.find((p) => p.slug === slug);
}

export function getSimilarPropertiesFromList(
  allProperties: Property[],
  property: Property,
  limit = 3
): Property[] {
  const candidates = allProperties.filter(
    (p) => p.id !== property.id && p.listingType === property.listingType
  );

  return candidates
    .sort((a, b) => {
      const aSameCity = a.city === property.city ? 1 : 0;
      const bSameCity = b.city === property.city ? 1 : 0;
      if (aSameCity !== bSameCity) return bSameCity - aSameCity;
      return (
        Math.abs(a.price - property.price) - Math.abs(b.price - property.price)
      );
    })
    .slice(0, limit);
}

export function getSimilarProperties(property: Property, limit = 3): Property[] {
  return getSimilarPropertiesFromList(SEED_PROPERTIES, property, limit);
}

export function filterPropertiesFromList(
  source: Property[],
  filters: PropertyFilters
): Property[] {
  let results = [...source];

  if (filters.query && filters.query.trim().length > 0) {
    const q = filters.query.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.addressLine.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q)
    );
  }

  if (filters.city && filters.city !== "all") {
    const c = filters.city.toLowerCase();
    results = results.filter((p) => p.city.toLowerCase() === c);
  }

  if (filters.listingType && filters.listingType !== "all") {
    results = results.filter((p) => p.listingType === filters.listingType);
  }

  if (filters.propertyType && filters.propertyType !== "all") {
    results = results.filter((p) => p.propertyType === filters.propertyType);
  }

  if (filters.status && filters.status !== "all") {
    results = results.filter((p) => p.status === filters.status);
  }

  if (typeof filters.minPrice === "number" && filters.minPrice > 0) {
    results = results.filter((p) => p.price >= filters.minPrice!);
  }

  if (typeof filters.maxPrice === "number" && filters.maxPrice > 0) {
    results = results.filter((p) => p.price <= filters.maxPrice!);
  }

  if (typeof filters.minBhk === "number" && filters.minBhk > 0) {
    results = results.filter((p) => p.bedrooms >= filters.minBhk!);
  }

  if (typeof filters.minBaths === "number" && filters.minBaths > 0) {
    results = results.filter((p) => p.bathrooms >= filters.minBaths!);
  }

  if (typeof filters.minSqft === "number" && filters.minSqft > 0) {
    results = results.filter((p) => p.sqft >= filters.minSqft!);
  }

  if (filters.amenities && filters.amenities.length > 0) {
    results = results.filter((p) =>
      filters.amenities!.every((amenity) => p.amenities.includes(amenity))
    );
  }

  switch (filters.sort) {
    case "price_asc":
      results.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      results.sort((a, b) => b.price - a.price);
      break;
    case "sqft_desc":
      results.sort((a, b) => b.sqft - a.sqft);
      break;
    case "newest":
      results.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case "featured":
    default:
      results.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        if (a.status === "sold" && b.status !== "sold") return 1;
        if (a.status !== "sold" && b.status === "sold") return -1;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
      break;
  }

  return results;
}

export function filterProperties(filters: PropertyFilters): Property[] {
  return filterPropertiesFromList(SEED_PROPERTIES, filters);
}

export function getCityCountsFromList(
  properties: Property[]
): Record<string, number> {
  return properties.reduce<Record<string, number>>((acc, prop) => {
    acc[prop.city] = (acc[prop.city] ?? 0) + 1;
    return acc;
  }, {});
}

export function getCityCounts(): Record<string, number> {
  return getCityCountsFromList(SEED_PROPERTIES);
}
