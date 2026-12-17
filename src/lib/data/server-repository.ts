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

export async function fetchAllPropertiesFromDB(): Promise<Property[]> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) return SEED_PROPERTIES;

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("properties")
      .select("*, property_images(*)")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return SEED_PROPERTIES;
    }

    return (data as DbPropertyRow[]).map(mapDbPropertyToDomain);
  } catch {
    return SEED_PROPERTIES;
  }
}

export async function fetchPropertyBySlugFromDB(
  slug: string
): Promise<Property | undefined> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) return getPropertyBySlug(slug);

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("properties")
      .select("*, property_images(*)")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) {
      return getPropertyBySlug(slug);
    }

    return mapDbPropertyToDomain(data as DbPropertyRow);
  } catch {
    return getPropertyBySlug(slug);
  }
}

export async function fetchSimilarPropertiesFromDB(
  property: Property,
  limit = 3
): Promise<Property[]> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) return getSimilarProperties(property, limit);

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("properties")
      .select("*, property_images(*)")
      .eq("listing_type", property.listingType)
      .neq("id", property.id)
      .limit(limit);

    if (error || !data) {
      return getSimilarProperties(property, limit);
    }

    return (data as DbPropertyRow[]).map(mapDbPropertyToDomain);
  } catch {
    return getSimilarProperties(property, limit);
  }
}
