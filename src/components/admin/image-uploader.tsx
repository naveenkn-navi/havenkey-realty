"use client";

import React, { useState } from "react";
import { ImagePlus, Star, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import {
  uploadPropertyImageFile,
  type AdminImageItem,
} from "@/lib/data/admin";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ImageUploaderProps {
  images: AdminImageItem[];
  onChange: (images: AdminImageItem[]) => void;
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    const uploaded: AdminImageItem[] = [];

    for (const file of files) {
      const res = await uploadPropertyImageFile(file);
      if (res.error) {
        toast.error(`Failed to upload ${file.name}: ${res.error}`);
      } else if (res.url) {
        uploaded.push({
          url: res.url,
          caption: file.name.replace(/\.[^/.]+$/, ""),
          isPrimary: images.length === 0 && uploaded.length === 0,
        });
      }
    }

    if (uploaded.length > 0) {
      onChange([...images, ...uploaded]);
      toast.success(`Uploaded ${uploaded.length} image(s) to Supabase Storage`);
    }
    setUploading(false);
    e.target.value = "";
  };

  const handleAddUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    onChange([
      ...images,
      {
        url: trimmed,
        caption: "Residence Photo",
        isPrimary: images.length === 0,
      },
    ]);
    setManualUrl("");
  };

  const setPrimary = (idx: number) => {
    onChange(
      images.map((img, i) => ({
        ...img,
        isPrimary: i === idx,
      }))
    );
  };

  const removeImage = (idx: number) => {
    const next = images.filter((_, i) => i !== idx);
    if (next.length > 0 && !next.some((i) => i.isPrimary)) {
      next[0].isPrimary = true;
    }
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {/* Upload Dropzone */}
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition-colors hover:border-[#2563EB] hover:bg-blue-50/30">
        <UploadCloud className="h-8 w-8 text-[#2563EB]" />
        <p className="mt-2 text-sm font-semibold text-[#0F172A]">
          {uploading
            ? "Uploading to Supabase Storage..."
            : "Click to upload property photos"}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          PNG, JPG, or WebP (stored in your property-images bucket)
        </p>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={uploading}
          onChange={handleFileSelect}
          className="hidden"
        />
      </label>

      {/* Optional Direct Image URL Input */}
      <div className="flex gap-2">
        <Input
          type="url"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          placeholder="Or paste an image URL (e.g., https://images.unsplash.com/...)"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleAddUrl}
          className="gap-1.5 shrink-0"
        >
          <ImagePlus className="h-4 w-4" />
          Add URL
        </Button>
      </div>

      {/* Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-slate-100",
                img.isPrimary
                  ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                  : "border-slate-200"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.caption || "Property"}
                className="h-28 w-full object-cover"
              />
              <div className="flex items-center justify-between bg-white px-2 py-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPrimary(idx)}
                  className={cn(
                    "inline-flex items-center gap-1 font-semibold cursor-pointer",
                    img.isPrimary
                      ? "text-[#2563EB]"
                      : "text-slate-500 hover:text-slate-900"
                  )}
                >
                  <Star
                    className={cn(
                      "h-3 w-3",
                      img.isPrimary && "fill-[#2563EB]"
                    )}
                  />
                  {img.isPrimary ? "Cover" : "Set Cover"}
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  aria-label="Remove image"
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
