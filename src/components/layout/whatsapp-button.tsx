"use client";

import React, { useMemo } from "react";
import { usePathname } from "next/navigation";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * Context-aware floating WhatsApp Business button.
 * - Compact bright pill on mobile (< md) positioned cleanly above bottom nav bars.
 * - Standard 56px circular FAB with hover label on tablet/desktop (md+).
 * - Hidden when printing brochures.
 */
export function WhatsAppButton() {
  const pathname = usePathname();
  const isPropertyPage = pathname.startsWith("/properties/");

  const whatsappUrl = useMemo(() => {
    let message = SITE_CONFIG.whatsappDefaultMessage;

    if (isPropertyPage) {
      const slugTitle = pathname
        .replace("/properties/", "")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      message = `Hi ${SITE_CONFIG.fullBrandName}, I'm interested in "${slugTitle}". Could you share the brochure or arrange a private viewing?`;
    }

    const cleanPhone = SITE_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }, [isPropertyPage, pathname]);

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className={cn(
        "group fixed z-40 flex items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-950/20 ring-2 ring-white transition-transform hover:scale-105 hover:bg-[#20BD5A] active:scale-95 print:hidden",
        // Compact bright size on mobile (< md), standard 56px FAB on md+
        "h-11 w-11 md:h-14 md:w-14",
        // Mobile positioning: safely above mobile bottom bars (higher on property page CTA bar)
        isPropertyPage
          ? "bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-3.5 md:bottom-6 md:right-6"
          : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3.5 md:bottom-6 md:right-6"
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className="h-5 w-5 md:h-7 md:w-7 fill-current"
        aria-hidden="true"
      >
        <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.13-.33.244-.73.244-1.088 0-.058 0-.144-.03-.215-.1-.172-2.434-1.39-2.678-1.39zm-2.908 7.593c-1.747 0-3.48-.53-4.942-1.49L7.793 24.41l1.132-3.337a8.955 8.955 0 0 1-1.72-5.272c0-4.955 4.04-8.995 8.997-8.995S25.2 10.845 25.2 15.8c0 4.958-4.04 8.998-8.998 8.998zm0-19.798c-5.96 0-10.8 4.842-10.8 10.8 0 1.964.53 3.898 1.546 5.574L5 27.176l5.974-1.92a10.807 10.807 0 0 0 16.03-9.455c0-5.958-4.842-10.8-10.802-10.8z" />
      </svg>

      <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 md:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}
