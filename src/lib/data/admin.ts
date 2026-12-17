import { createClient } from "@/lib/supabase/client";
import {
  mapDbPropertyToDomain,
  type DbPropertyRow,
} from "@/lib/data/supabase-mapper";
import type { TourRequestRecord } from "@/lib/data/tours";
import type {
  Property,
  PropertyStatus,
  TourStatus,
  TourType,
} from "@/lib/types/domain";
import type { PropertyFormValues } from "@/lib/validations/property";

export interface AdminImageItem {
  id?: string;
  url: string;
  caption: string;
  isPrimary: boolean;
}

export async function fetchAllAdminProperties(): Promise<Property[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as DbPropertyRow[]).map(mapDbPropertyToDomain);
}

export async function fetchAdminPropertyById(
  id: string
): Promise<Property | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapDbPropertyToDomain(data as DbPropertyRow);
}

async function triggerPublicRevalidate() {
  try {
    await fetch("/api/revalidate", { method: "POST" });
  } catch {
    // Non-blocking cache invalidation
  }
}

export async function updatePropertyQuickFields(
  id: string,
  updates: { status?: PropertyStatus; is_featured?: boolean }
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase
    .from("properties")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  await triggerPublicRevalidate();
  return { ok: true };
}

export async function deleteAdminProperty(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  await triggerPublicRevalidate();
  return { ok: true };
}

export async function saveAdminProperty(
  values: PropertyFormValues,
  images: AdminImageItem[],
  existingId?: string
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const supabase = createClient();

  const highlights = (values.highlightsText ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const payload = {
    slug: values.slug,
    title: values.title,
    description: values.description,
    price: Math.round(values.price),
    listing_type: values.listingType,
    property_type: values.propertyType,
    status: values.status,
    is_featured: values.isFeatured,
    bedrooms: values.bedrooms,
    bathrooms: values.bathrooms,
    sqft: values.sqft,
    lot_sqft: values.lotSqft || null,
    year_built: values.yearBuilt,
    parking_spaces: values.parkingSpaces,
    maintenance_monthly: values.maintenanceMonthly,
    property_tax_annual: values.propertyTaxAnnual,
    facing: values.facing,
    furnishing: values.furnishing,
    rera_approved: values.reraApproved,
    address_line: values.addressLine,
    neighborhood: values.neighborhood,
    city: values.city,
    state: values.state,
    pin_code: values.pinCode,
    latitude: values.latitude,
    longitude: values.longitude,
    amenities: values.amenities,
    highlights,
    updated_at: new Date().toISOString(),
  };

  let propertyId = existingId;

  if (existingId) {
    const { error } = await supabase
      .from("properties")
      .update(payload)
      .eq("id", existingId);

    if (error) return { ok: false, error: error.message };
  } else {
    const { data, error } = await supabase
      .from("properties")
      .insert(payload)
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: error?.message ?? "Failed to create property" };
    }
    propertyId = data.id;
  }

  if (propertyId && images.length > 0) {
    // Replace images cleanly
    await supabase
      .from("property_images")
      .delete()
      .eq("property_id", propertyId);

    const hasPrimary = images.some((i) => i.isPrimary);
    const imageRows = images.map((img, idx) => ({
      property_id: propertyId,
      url: img.url,
      caption: img.caption || values.title,
      sort_order: idx + 1,
      is_primary: hasPrimary ? img.isPrimary : idx === 0,
    }));

    const { error: imgErr } = await supabase
      .from("property_images")
      .insert(imageRows);

    if (imgErr) {
      return { ok: false, error: imgErr.message };
    }
  }

  await triggerPublicRevalidate();
  return { ok: true, id: propertyId };
}

export async function uploadPropertyImageFile(
  file: File
): Promise<{ url?: string; error?: string }> {
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `listings/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from("property-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    return { error: error.message };
  }

  const { data } = supabase.storage
    .from("property-images")
    .getPublicUrl(filePath);

  return { url: data.publicUrl };
}

export async function fetchAllAdminLeads(): Promise<TourRequestRecord[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tour_requests")
    .select(
      `
      id, property_id, user_id, buyer_name, buyer_email, buyer_phone,
      tour_type, preferred_date, preferred_time_slot, message, status,
      agent_notes, created_at,
      properties (
        id, slug, title, city, neighborhood, price, listing_type,
        property_images ( url, is_primary, sort_order )
      )
    `
    )
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row: Record<string, unknown>) => {
    const prop = row.properties as Record<string, unknown> | null;
    const imgs =
      (prop?.property_images as Array<Record<string, unknown>> | undefined) ??
      [];
    const primary = imgs.find((i) => i.is_primary) ?? imgs[0];

    return {
      id: String(row.id),
      propertyId: String(row.property_id),
      userId: row.user_id ? String(row.user_id) : null,
      buyerName: String(row.buyer_name),
      buyerEmail: String(row.buyer_email),
      buyerPhone: String(row.buyer_phone),
      tourType: row.tour_type as TourType,
      preferredDate: String(row.preferred_date),
      preferredTimeSlot: String(row.preferred_time_slot),
      message: row.message ? String(row.message) : null,
      status: row.status as TourStatus,
      agentNotes: row.agent_notes ? String(row.agent_notes) : null,
      createdAt: String(row.created_at),
      property: prop
        ? {
            id: String(prop.id),
            slug: String(prop.slug),
            title: String(prop.title),
            city: String(prop.city),
            neighborhood: String(prop.neighborhood),
            price: Number(prop.price),
            listingType: prop.listing_type as "sale" | "rent",
            coverUrl: primary?.url ? String(primary.url) : undefined,
          }
        : undefined,
    };
  });
}

export async function updateAdminLead(
  id: string,
  updates: { status?: TourStatus; agent_notes?: string }
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase
    .from("tour_requests")
    .update(updates)
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
