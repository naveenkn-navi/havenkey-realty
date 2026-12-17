import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { SEED_PROPERTIES } from "@/lib/data/properties";
import {
  getPropertyBySlug,
  getSimilarProperties,
} from "@/lib/data/repository";
import {
  mapDbPropertyToDomain,
  type DbPropertyRow,
} from "@/lib/data/supabase-mapper";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Property } from "@/lib/types/domain";

function getPublicClient() {
  const { url, key } = getSupabaseConfig();
  return createSupabaseClient(url, key);
}

const SUMMARY_SELECT = `
  id, slug, title, price, listing_type, property_type, status, is_featured,
  bedrooms, bathrooms, sqft, neighborhood, city, state, latitude, longitude,
  rera_approved, amenities, created_at,
  property_images ( id, url, caption, sort_order, is_primary )
`;

function toSummaryProperty(row: Record<string, unknown>): Property {
  const imgs =
    (row.property_images as Array<Record<string, unknown>> | undefined) ?? [];
  const primary = imgs.find((i) => i.is_primary) ?? imgs[0];

  const fullRow: DbPropertyRow = {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: "",
    price: Number(row.price),
    listing_type: row.listing_type as DbPropertyRow["listing_type"],
    property_type: row.property_type as DbPropertyRow["property_type"],
    status: row.status as DbPropertyRow["status"],
    is_featured: Boolean(row.is_featured),
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    sqft: Number(row.sqft),
    lot_sqft: null,
    year_built: 2024,
    parking_spaces: 2,
    maintenance_monthly: 0,
    property_tax_annual: 0,
    facing: "North",
    furnishing: "Semi-Furnished",
    rera_approved: Boolean(row.rera_approved),
    address_line: "",
    neighborhood: String(row.neighborhood),
    city: String(row.city),
    state: String(row.state),
    pin_code: "",
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    amenities: (row.amenities as string[] | null) ?? [],
    highlights: [],
    created_at: String(row.created_at),
    property_images: primary
      ? [
          {
            id: String(primary.id),
            url: String(primary.url),
            caption: String(primary.caption ?? ""),
            sort_order: Number(primary.sort_order ?? 1),
            is_primary: Boolean(primary.is_primary),
          },
        ]
      : [],
  };

  return mapDbPropertyToDomain(fullRow);
}

const getCachedSummaries = unstable_cache(
  async (): Promise<Property[]> => {
    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) {
      return SEED_PROPERTIES.map((p) => ({
        ...p,
        description: "",
        highlights: [],
        images: p.images.slice(0, 1),
      }));
    }

    try {
      const supabase = getPublicClient();
      const { data, error } = await supabase
        .from("properties")
        .select(SUMMARY_SELECT)
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        return SEED_PROPERTIES.map((p) => ({
          ...p,
          description: "",
          highlights: [],
          images: p.images.slice(0, 1),
        }));
      }

      return (data as Array<Record<string, unknown>>).map(toSummaryProperty);
    } catch {
      return SEED_PROPERTIES.map((p) => ({
        ...p,
        description: "",
        highlights: [],
        images: p.images.slice(0, 1),
      }));
    }
  },
  ["properties-summaries-v1"],
  { tags: ["properties"], revalidate: 300 }
);

export async function fetchPropertySummariesFromDB(): Promise<Property[]> {
  return getCachedSummaries();
}

export async function fetchAllPropertiesFromDB(): Promise<Property[]> {
  return getCachedSummaries();
}

export async function fetchPropertyBySlugFromDB(
  slug: string
): Promise<Property | undefined> {
  const fetcher = unstable_cache(
    async () => {
      const { isConfigured } = getSupabaseConfig();
      if (!isConfigured) return getPropertyBySlug(slug) ?? null;

      try {
        const supabase = getPublicClient();
        const { data, error } = await supabase
          .from("properties")
          .select("*, property_images(*)")
          .eq("slug", slug)
          .maybeSingle();

        if (error || !data) {
          return getPropertyBySlug(slug) ?? null;
        }

        return mapDbPropertyToDomain(data as DbPropertyRow);
      } catch {
        return getPropertyBySlug(slug) ?? null;
      }
    },
    ["property-by-slug-v1", slug],
    { tags: ["properties"], revalidate: 300 }
  );

  const result = await fetcher();
  return result ?? undefined;
}

export async function fetchSimilarPropertiesFromDB(
  property: Property,
  limit = 3
): Promise<Property[]> {
  const fetcher = unstable_cache(
    async () => {
      const { isConfigured } = getSupabaseConfig();
      if (!isConfigured) return getSimilarProperties(property, limit);

      try {
        const supabase = getPublicClient();
        const { data, error } = await supabase
          .from("properties")
          .select(SUMMARY_SELECT)
          .eq("listing_type", property.listingType)
          .neq("id", property.id)
          .limit(limit);

        if (error || !data) {
          return getSimilarProperties(property, limit);
        }

        return (data as Array<Record<string, unknown>>).map(toSummaryProperty);
      } catch {
        return getSimilarProperties(property, limit);
      }
    },
    ["similar-properties-v1", property.id, property.listingType, String(limit)],
    { tags: ["properties"], revalidate: 300 }
  );

  return fetcher();
}
