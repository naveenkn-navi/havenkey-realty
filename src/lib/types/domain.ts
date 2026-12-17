export type ListingType = "sale" | "rent";

export type PropertyType =
  | "apartment"
  | "villa"
  | "penthouse"
  | "independent_house"
  | "townhouse"
  | "plot";

export type PropertyStatus = "active" | "pending" | "sold";

export type TourType = "in_person" | "video_chat";

export type TourStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface AgentProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  title: string;
  reraId: string;
  avatarUrl: string;
}

export interface PropertyImage {
  id: string;
  url: string;
  caption: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number; // INR total for sale, INR/month for rent
  listingType: ListingType;
  propertyType: PropertyType;
  status: PropertyStatus;
  isFeatured: boolean;
  bedrooms: number; // BHK count (0 for plot)
  bathrooms: number;
  sqft: number;
  lotSqft: number | null;
  yearBuilt: number;
  parkingSpaces: number;
  maintenanceMonthly: number; // INR/month society maintenance
  propertyTaxAnnual: number; // INR/year
  facing: string;
  furnishing: "Unfurnished" | "Semi-Furnished" | "Fully Furnished";
  reraApproved: boolean;
  addressLine: string;
  neighborhood: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
  amenities: string[];
  highlights: string[];
  images: PropertyImage[];
  agent: AgentProfile;
  createdAt: string;
}

export type SortOption =
  | "featured"
  | "price_asc"
  | "price_desc"
  | "newest"
  | "sqft_desc";

export interface PropertyFilters {
  query?: string;
  city?: string;
  listingType?: ListingType | "all";
  propertyType?: PropertyType | "all";
  status?: PropertyStatus | "all";
  minPrice?: number;
  maxPrice?: number;
  minBhk?: number;
  minBaths?: number;
  minSqft?: number;
  amenities?: string[];
  sort?: SortOption;
}
