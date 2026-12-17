"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  Heart,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  X,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/listings?listingType=sale", label: "Buy" },
  { href: "/listings?listingType=rent", label: "Rent" },
  { href: "/listings", label: "All Residences" },
  { href: "/#cities", label: "Cities" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const { favoriteIds } = useFavorites();

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-sm transition-transform group-hover:scale-105">
            <Building2 className="h-5 w-5 text-[#60A5FA]" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-[#0F172A] leading-none">
              HavenKey
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2563EB] mt-0.5">
              Luxury Realty
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/listings" && pathname === "/listings";
            return (
              <Link
                key={link.label}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-[#2563EB]",
                  isActive ? "text-[#2563EB] font-semibold" : "text-slate-600"
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {user && (
            <Link
              href="/tours"
              className={cn(
                "text-sm font-medium transition-colors hover:text-[#2563EB]",
                pathname === "/tours"
                  ? "text-[#2563EB] font-semibold"
                  : "text-slate-600"
              )}
            >
              My Tours
            </Link>
          )}

          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className={cn(
                "inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#2563EB] hover:bg-blue-100 transition-colors",
                pathname.startsWith("/admin") && "bg-[#2563EB] text-white"
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          )}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/favorites"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100 transition-colors"
            title="Saved homes shortlist"
          >
            <Heart
              className={cn(
                "h-3.5 w-3.5",
                favoriteIds.length > 0
                  ? "fill-rose-500 text-rose-500"
                  : "text-slate-500"
              )}
            />
            <span>Saved</span>
            <span className="tabular-nums rounded-full bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0F172A] border border-slate-200">
              {favoriteIds.length}
            </span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0F172A]">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {profile?.fullName ?? user.email}
                {profile?.role === "admin" && (
                  <span className="ml-1 rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] text-white">
                    ADMIN
                  </span>
                )}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </div>
          ) : (
            <Link href="/auth">
              <Button variant="accent" size="sm" className="rounded-lg gap-1.5">
                <LogIn className="h-3.5 w-3.5" />
                Sign In / Demo
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/favorites"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700"
            aria-label="Saved homes"
          >
            <Heart
              className={cn(
                "h-4 w-4",
                favoriteIds.length > 0 ? "fill-rose-500 text-rose-500" : ""
              )}
            />
            {favoriteIds.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white tabular-nums">
                {favoriteIds.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-lg">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
            ))}

            <Link
              href="/favorites"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-500" />
                Saved Residences ({favoriteIds.length})
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </Link>

            {user && (
              <Link
                href="/tours"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <CalendarCheck className="h-4 w-4 text-[#2563EB]" />
                  My Tour Requests
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
            )}

            {profile?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2.5 text-sm font-bold text-[#2563EB]"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Admin Portal
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <Button
                variant="outline"
                onClick={handleSignOut}
                className="w-full justify-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({profile?.fullName ?? user.email})
              </Button>
            ) : (
              <Link href="/auth" onClick={() => setMobileOpen(false)}>
                <Button variant="accent" className="w-full justify-center gap-2">
                  <LogIn className="h-4 w-4" />
                  Sign In / 1-Click Demo
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
