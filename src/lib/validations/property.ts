import { z } from "zod";

export const propertyFormSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters"),
  slug: z
    .string()
    .trim()
    .min(3, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().min(20, "Description must be at least 20 characters"),
  price: z.coerce.number().min(10000, "Enter a valid INR price"),
  listingType: z.enum(["sale", "rent"]),
  propertyType: z.enum([
    "apartment",
    "villa",
    "penthouse",
    "independent_house",
    "townhouse",
    "plot",
  ]),
  status: z.enum(["active", "pending", "sold"]),
  isFeatured: z.boolean(),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().min(0).max(20),
  sqft: z.coerce.number().int().min(100, "Enter valid Sq. Ft."),
  lotSqft: z.coerce.number().int().min(0).nullable().optional(),
  yearBuilt: z.coerce.number().int().min(1950).max(2030),
  parkingSpaces: z.coerce.number().int().min(0).max(20),
  maintenanceMonthly: z.coerce.number().int().min(0),
  propertyTaxAnnual: z.coerce.number().int().min(0),
  facing: z.string().trim().min(2, "Facing is required"),
  furnishing: z.enum(["Unfurnished", "Semi-Furnished", "Fully Furnished"]),
  reraApproved: z.boolean(),
  addressLine: z.string().trim().min(4, "Address is required"),
  neighborhood: z.string().trim().min(2, "Neighborhood is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pinCode: z.string().trim().min(4, "PIN code is required"),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  amenities: z.array(z.string()),
  highlightsText: z.string().optional(),
});

export type PropertyFormValues = z.infer<typeof propertyFormSchema>;
