"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Lightweight top navigation progress indicator.
 * Shows immediate visual feedback when a route transition starts on any link click.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigatingKey, setNavigatingKey] = useState<string | null>(null);
  const currentKey = `${pathname}?${searchParams.toString()}`;
  const isNavigating = navigatingKey !== null && navigatingKey !== currentKey;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
        return;
      }
      if (href !== pathname && href !== currentKey) {
        setNavigatingKey(currentKey);
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname, currentKey]);

  if (!isNavigating) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-blue-100 print:hidden"
    >
      <div className="h-full w-1/2 animate-[pulse_0.8s_ease-in-out_infinite] bg-[#2563EB]" />
    </div>
  );
}
