"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  Compass,
  Heart,
  Home,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { favoriteIds } = useFavorites();
  const [pendingHref, setPendingHref] = useState<{
    from: string;
    to: string;
  } | null>(null);

  // Property details page has its own sticky Price + Schedule Tour bar on mobile
  if (pathname.startsWith("/properties/")) {
    return null;
  }

  const optimisticPath =
    pendingHref && pendingHref.from === pathname ? pendingHref.to : pathname;

  const tabs = [
    {
      href: "/",
      label: "Home",
      icon: Home,
      active: optimisticPath === "/",
    },
    {
      href: "/listings",
      label: "Explore",
      icon: Compass,
      active: optimisticPath.startsWith("/listings"),
    },
    {
      href: "/favorites",
      label: "Saved",
      icon: Heart,
      badge: favoriteIds.length,
      active: optimisticPath.startsWith("/favorites"),
    },
    user
      ? {
          href: "/tours",
          label: "My Tours",
          icon: CalendarCheck,
          active: optimisticPath.startsWith("/tours"),
        }
      : {
          href: "/auth",
          label: "Sign In",
          icon: LogIn,
          active: optimisticPath.startsWith("/auth"),
        },
  ];

  return (
    <nav
      aria-label="Mobile customer navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden print:hidden"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            onClick={(e) => {
              if (tab.href === pathname) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
              }
              setPendingHref({ from: pathname, to: tab.href });
            }}
            className={cn(
              "relative flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-transform active:scale-95",
              tab.active ? "text-[#2563EB]" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <div className="relative">
              <Icon
                className={cn(
                  "h-5 w-5",
                  tab.active ? "text-[#2563EB]" : "text-slate-400"
                )}
              />
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span className="absolute -right-2.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[9px] font-bold text-white tabular-nums">
                  {tab.badge}
                </span>
              )}
            </div>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
