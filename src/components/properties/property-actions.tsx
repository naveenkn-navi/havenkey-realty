"use client";

import React from "react";
import { Heart, Printer, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useFavorites } from "@/components/providers/favorites-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PropertyActionsProps {
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
}

export function PropertyActions({
  propertyId,
  propertySlug,
  propertyTitle,
}: PropertyActionsProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(propertyId) || isFavorite(propertySlug);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Property link copied to clipboard");
    } catch {
      toast.error("Unable to copy link");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button
        variant="outline"
        size="sm"
        onClick={() => window.print()}
        className="gap-1.5"
      >
        <Printer className="h-3.5 w-3.5" />
        Brochure / PDF
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleShare}
        className="gap-1.5"
      >
        <Share2 className="h-3.5 w-3.5" />
        Share
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toggleFavorite(propertyId, propertyTitle, propertySlug)}
        className="gap-1.5"
      >
        <Heart
          className={cn(
            "h-3.5 w-3.5",
            saved ? "fill-rose-500 text-rose-500" : "text-slate-600"
          )}
        />
        {saved ? "Saved" : "Save"}
      </Button>
    </div>
  );
}
