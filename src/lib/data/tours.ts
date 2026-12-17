import { createClient } from "@/lib/supabase/client";
import type { TourStatus, TourType } from "@/lib/types/domain";

export interface TourRequestRecord {
  id: string;
  propertyId: string;
  userId: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  tourType: TourType;
  preferredDate: string;
  preferredTimeSlot: string;
  message: string | null;
  status: TourStatus;
  agentNotes: string | null;
  createdAt: string;
  property?: {
    id: string;
    slug: string;
    title: string;
    city: string;
    neighborhood: string;
    price: number;
    listingType: "sale" | "rent";
    coverUrl?: string;
  };
}

export interface CreateTourInput {
  propertyId: string;
  propertySlug: string;
  userId: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  tourType: TourType;
  preferredDate: string;
  preferredTimeSlot: string;
  message?: string;
}

export async function submitTourRequest(
  input: CreateTourInput
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();

  // Resolve real DB property UUID by slug if needed (in case UI rendered seed ID)
  let resolvedPropertyId = input.propertyId;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(resolvedPropertyId)) {
    const { data: propRow } = await supabase
      .from("properties")
      .select("id")
      .eq("slug", input.propertySlug)
      .maybeSingle();

    if (propRow?.id) {
      resolvedPropertyId = propRow.id;
    } else {
      return {
        ok: false,
        error:
          "Database tables are not seeded yet. Run supabase/migrations/001_initial_schema.sql and supabase/seed.sql in Supabase first.",
      };
    }
  }

  const { error } = await supabase.from("tour_requests").insert({
    property_id: resolvedPropertyId,
    user_id: input.userId,
    buyer_name: input.buyerName,
    buyer_email: input.buyerEmail,
    buyer_phone: input.buyerPhone,
    tour_type: input.tourType,
    preferred_date: input.preferredDate,
    preferred_time_slot: input.preferredTimeSlot,
    message: input.message ?? null,
    status: "pending",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function fetchMyTourRequests(
  userId: string
): Promise<TourRequestRecord[]> {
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
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row: Record<string, unknown>) => {
    const prop = row.properties as Record<string, unknown> | null;
    const imgs = (prop?.property_images as Array<Record<string, unknown>> | undefined) ?? [];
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

export async function cancelMyTourRequest(
  tourId: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase
    .from("tour_requests")
    .update({ status: "cancelled" })
    .eq("id", tourId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
