"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ALL_AMENITIES } from "@/lib/data/properties";
import {
  saveAdminProperty,
  type AdminImageItem,
} from "@/lib/data/admin";
import type { Property } from "@/lib/types/domain";
import {
  propertyFormSchema,
  type PropertyFormValues,
} from "@/lib/validations/property";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUploader } from "@/components/admin/image-uploader";
import { LocationPickerMap } from "@/components/map/location-picker-map";

interface ListingFormProps {
  initialProperty?: Property;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ListingForm({ initialProperty }: ListingFormProps) {
  const router = useRouter();
  const [images, setImages] = useState<AdminImageItem[]>(
    initialProperty?.images.map((img) => ({
      id: img.id,
      url: img.url,
      caption: img.caption,
      isPrimary: img.isPrimary,
    })) ?? []
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(propertyFormSchema) as any,
    defaultValues: initialProperty
      ? {
          title: initialProperty.title,
          slug: initialProperty.slug,
          description: initialProperty.description,
          price: initialProperty.price,
          listingType: initialProperty.listingType,
          propertyType: initialProperty.propertyType,
          status: initialProperty.status,
          isFeatured: initialProperty.isFeatured,
          bedrooms: initialProperty.bedrooms,
          bathrooms: initialProperty.bathrooms,
          sqft: initialProperty.sqft,
          lotSqft: initialProperty.lotSqft,
          yearBuilt: initialProperty.yearBuilt,
          parkingSpaces: initialProperty.parkingSpaces,
          maintenanceMonthly: initialProperty.maintenanceMonthly,
          propertyTaxAnnual: initialProperty.propertyTaxAnnual,
          facing: initialProperty.facing,
          furnishing: initialProperty.furnishing,
          reraApproved: initialProperty.reraApproved,
          addressLine: initialProperty.addressLine,
          neighborhood: initialProperty.neighborhood,
          city: initialProperty.city,
          state: initialProperty.state,
          pinCode: initialProperty.pinCode,
          latitude: initialProperty.latitude,
          longitude: initialProperty.longitude,
          amenities: initialProperty.amenities,
          highlightsText: initialProperty.highlights.join("\n"),
        }
      : {
          title: "",
          slug: "",
          description: "",
          price: 45000000,
          listingType: "sale",
          propertyType: "apartment",
          status: "active",
          isFeatured: false,
          bedrooms: 3,
          bathrooms: 3,
          sqft: 2600,
          lotSqft: null,
          yearBuilt: 2024,
          parkingSpaces: 2,
          maintenanceMonthly: 18000,
          propertyTaxAnnual: 85000,
          facing: "North",
          furnishing: "Semi-Furnished",
          reraApproved: true,
          addressLine: "",
          neighborhood: "",
          city: "Mumbai",
          state: "Maharashtra",
          pinCode: "400018",
          latitude: 19.076,
          longitude: 72.8777,
          amenities: ["Smart Home", "24/7 Security"],
          highlightsText: "",
        },
  });

  const latitude = useWatch({ control, name: "latitude" });
  const longitude = useWatch({ control, name: "longitude" });
  const selectedAmenities = useWatch({ control, name: "amenities" }) ?? [];

  const toggleAmenity = (amenity: string) => {
    const next = selectedAmenities.includes(amenity)
      ? selectedAmenities.filter((a) => a !== amenity)
      : [...selectedAmenities, amenity];
    setValue("amenities", next);
  };

  const onSubmit = async (values: PropertyFormValues) => {
    if (images.length === 0) {
      toast.error("Please add at least one property photo");
      return;
    }

    const res = await saveAdminProperty(values, images, initialProperty?.id);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save residence");
      return;
    }

    toast.success(
      initialProperty
        ? "Residence updated successfully"
        : "New residence published to catalog"
    );
    router.push("/admin/listings");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-4xl">
      {/* Basic Details */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          1. Core Residence Details
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Residence Title
            </label>
            <Input
              className="mt-1"
              placeholder="e.g., Worli Sea-Facing Sky Residence"
              {...register("title", {
                onChange: (e) => {
                  if (!initialProperty) {
                    setValue("slug", slugify(e.target.value));
                  }
                },
              })}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              URL Slug
            </label>
            <Input className="mt-1" {...register("slug")} />
            {errors.slug && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.slug.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Price (INR ₹)
            </label>
            <Input
              type="number"
              className="mt-1 tabular-nums"
              {...register("price")}
            />
            {errors.price && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.price.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Listing Type
            </label>
            <select
              {...register("listingType")}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="sale">For Sale</option>
              <option value="rent">For Rent (Monthly)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Property Type
            </label>
            <select
              {...register("propertyType")}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="apartment">Luxury Apartment</option>
              <option value="penthouse">Sky Penthouse</option>
              <option value="villa">Private Villa</option>
              <option value="independent_house">Independent Bungalow</option>
              <option value="townhouse">Townhouse</option>
              <option value="plot">Land / Plot</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Status
            </label>
            <select
              {...register("status")}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="active">Available</option>
              <option value="pending">Under Offer</option>
              <option value="sold">Sold</option>
            </select>
          </div>

          <div className="flex items-center gap-6 pt-5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                {...register("isFeatured")}
                className="h-4 w-4 rounded border-slate-300 accent-[#2563EB]"
              />
              Featured on Home
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                {...register("reraApproved")}
                className="h-4 w-4 rounded border-slate-300 accent-[#2563EB]"
              />
              RERA Approved
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Editorial Description
            </label>
            <textarea
              rows={4}
              {...register("description")}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Specifications */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          2. Specifications &amp; Financials
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              BHK (Bedrooms)
            </label>
            <Input type="number" className="mt-1" {...register("bedrooms")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Bathrooms
            </label>
            <Input
              type="number"
              step="0.5"
              className="mt-1"
              {...register("bathrooms")}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Super Area (Sq. Ft.)
            </label>
            <Input type="number" className="mt-1" {...register("sqft")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Parking Bays
            </label>
            <Input
              type="number"
              className="mt-1"
              {...register("parkingSpaces")}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Year Built
            </label>
            <Input type="number" className="mt-1" {...register("yearBuilt")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Facing
            </label>
            <Input className="mt-1" {...register("facing")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Furnishing
            </label>
            <select
              {...register("furnishing")}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="Unfurnished">Unfurnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Fully Furnished">Fully Furnished</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Monthly Maint. (₹)
            </label>
            <Input
              type="number"
              className="mt-1"
              {...register("maintenanceMonthly")}
            />
          </div>
        </div>
      </section>

      {/* Location & Map Picker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          3. Location &amp; Map Pin
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Street Address
            </label>
            <Input className="mt-1" {...register("addressLine")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Neighborhood
            </label>
            <Input className="mt-1" {...register("neighborhood")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              City
            </label>
            <Input className="mt-1" {...register("city")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              State
            </label>
            <Input className="mt-1" {...register("state")} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              PIN Code
            </label>
            <Input className="mt-1" {...register("pinCode")} />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Click anywhere on the map to set property coordinates
            </span>
            <span className="font-mono text-slate-500 tabular-nums">
              {Number(latitude).toFixed(4)}, {Number(longitude).toFixed(4)}
            </span>
          </div>
          <LocationPickerMap
            latitude={Number(latitude) || 19.076}
            longitude={Number(longitude) || 72.8777}
            onChange={(lat, lng) => {
              setValue("latitude", lat);
              setValue("longitude", lng);
            }}
          />
        </div>
      </section>

      {/* Amenities & Highlights */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          4. Amenities &amp; Highlights
        </h2>

        <div className="flex flex-wrap gap-2">
          {ALL_AMENITIES.map((amenity) => {
            const active = selectedAmenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {amenity}
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Key Highlights (one per line)
          </label>
          <textarea
            rows={3}
            {...register("highlightsText")}
            placeholder="270-degree sea views&#10;Private elevator lobby"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </section>

      {/* Photos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          5. Property Gallery (Supabase Storage)
        </h2>
        <ImageUploader images={images} onChange={setImages} />
      </section>

      {/* Submit (Sticky bottom bar on mobile/tablet, inline on desktop) */}
      <div className="sticky bottom-[60px] md:bottom-0 z-20 -mx-4 flex items-center justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/listings")}
          className="min-h-[44px]"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="accent"
          size="lg"
          disabled={isSubmitting}
          className="min-h-[44px]"
        >
          {isSubmitting
            ? "Saving..."
            : initialProperty
              ? "Save Changes"
              : "Publish Residence"}
        </Button>
      </div>
    </form>
  );
}
