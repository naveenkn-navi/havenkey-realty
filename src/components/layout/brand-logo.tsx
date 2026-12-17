import React from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  subtitle?: string;
  className?: string;
}

/**
 * Single source of truth for the HavenKey (or custom client) brand logo.
 * Used in Navbar, Footer, Auth page, AdminShell, and Printable Brochures.
 */
export function BrandLogo({
  variant = "light",
  subtitle = SITE_CONFIG.brandSubtext,
  className,
}: BrandLogoProps) {
  const customSrc =
    variant === "dark"
      ? SITE_CONFIG.logoDarkPath ?? SITE_CONFIG.logoPath
      : SITE_CONFIG.logoPath;

  if (customSrc) {
    return (
      <div className={cn("flex items-center gap-2.5", className)}>
        <Image
          src={customSrc}
          alt={SITE_CONFIG.fullBrandName}
          width={140}
          height={36}
          className="h-9 w-auto object-contain"
          priority
        />
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm",
          variant === "dark"
            ? "bg-white/10 text-white"
            : "bg-[#0F172A] text-white"
        )}
      >
        <Building2 className="h-5 w-5 text-[#60A5FA]" />
      </div>
      <div className="flex flex-col">
        <span
          className={cn(
            "text-base font-bold tracking-tight leading-none",
            variant === "dark" ? "text-white" : "text-[#0F172A]"
          )}
        >
          {SITE_CONFIG.brandName}
        </span>
        <span
          className={cn(
            "mt-0.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em]",
            variant === "dark" ? "text-[#60A5FA]" : "text-[#2563EB]"
          )}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
}
