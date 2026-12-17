import { DEMO_AGENTS } from "@/lib/data/properties";
import type {
  AgentProfile,
  ListingType,
  Property,
  PropertyImage,
  PropertyStatus,
  PropertyType,
} from "@/lib/types/domain";

export interface DbPropertyImageRow {
  id: string;
  url: string;
  caption: string;
  sort_order: number;
  is_primary: boolean;
}

export interface DbProfileRow {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: "user" | "admin";
  title: string | null;
  rera_id: string | null;
}

export interface DbPropertyRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  listing_type: ListingType;
  property_type: PropertyType;
  status: PropertyStatus;
  is_featured: boolean;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lot_sqft: number | null;
  year_built: number;
  parking_spaces: number;
  maintenance_monthly: number;
  property_tax_annual: number;
  facing: string;
  furnishing: "Unfurnished" | "Semi-Furnished" | "Fully Furnished";
  rera_approved: boolean;
  address_line: string;
  neighborhood: string;
  city: string;
  state: string;
  pin_code: string;
  latitude: number;
  longitude: number;
  amenities: string[] | null;
  highlights: string[] | null;
  created_at: string;
  property_images?: DbPropertyImageRow[];
  agent?: DbProfileRow | null;
}

export function mapDbPropertyToDomain(row: DbPropertyRow): Property {
  const images: PropertyImage[] = (row.property_images ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      url: img.url,
      caption: img.caption ?? "",
      sortOrder: img.sort_order,
      isPrimary: img.is_primary,
    }));

  const cityLower = row.city.toLowerCase();
  const defaultAgent =
    cityLower === "bengaluru" ||
    cityLower === "hyderabad" ||
    cityLower === "chennai"
      ? DEMO_AGENTS[1]
      : cityLower === "gurugram" || cityLower === "new delhi"
        ? DEMO_AGENTS[2]
        : DEMO_AGENTS[0];
  const agent: AgentProfile = row.agent
    ? {
        id: row.agent.id,
        fullName: row.agent.full_name || defaultAgent.fullName,
        email: row.agent.email || defaultAgent.email,
        phone: row.agent.phone || defaultAgent.phone,
        title: row.agent.title || defaultAgent.title,
        reraId: row.agent.rera_id || defaultAgent.reraId,
        avatarUrl: row.agent.avatar_url || defaultAgent.avatarUrl,
      }
    : defaultAgent;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    listingType: row.listing_type,
    propertyType: row.property_type,
    status: row.status,
    isFeatured: row.is_featured,
    bedrooms: row.bedrooms,
    bathrooms: Number(row.bathrooms),
    sqft: row.sqft,
    lotSqft: row.lot_sqft,
    yearBuilt: row.year_built,
    parkingSpaces: row.parking_spaces,
    maintenanceMonthly: row.maintenance_monthly,
    propertyTaxAnnual: row.property_tax_annual,
    facing: row.facing,
    furnishing: row.furnishing,
    reraApproved: row.rera_approved,
    addressLine: row.address_line,
    neighborhood: row.neighborhood,
    city: row.city,
    state: row.state,
    pinCode: row.pin_code,
    latitude: row.latitude,
    longitude: row.longitude,
    amenities: row.amenities ?? [],
    highlights: row.highlights ?? [],
    images,
    agent,
    createdAt: row.created_at,
  };
}
