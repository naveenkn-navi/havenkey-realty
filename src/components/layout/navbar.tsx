"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  CalendarCheck,
  ChevronDown,
  Heart,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";

const NAV_LINKS = [
  { href: "/listings?listingType=sale", label: "Buy" },
  { href: "/listings?listingType=rent", label: "Rent" },
  { href: "/listings", label: "All Residences" },
  { href: "/#cities", label: "Cities" },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "HK").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const [accountMenuPath, setAccountMenuPath] = useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;
  const accountMenuOpen = accountMenuPath === pathname;
  const setDrawerOpen = (open: boolean) => setDrawerPath(open ? pathname : null);
  const setAccountMenuOpen = (open: boolean) =>
    setAccountMenuPath(open ? pathname : null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const { user, profile, signOut } = useAuth();
  const { favoriteIds } = useFavorites();

  // Close account dropdown on outside click / Escape
  useEffect(() => {
    if (!accountMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuPath(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuPath(null);
    };
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [accountMenuOpen]);

  const handleSignOut = async () => {
    await signOut();
    setDrawerOpen(false);
    setAccountMenuOpen(false);
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

  const displayName = profile?.fullName || user?.email || "Account";
  const initials = getInitials(profile?.fullName, user?.email);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-sm transition-transform group-hover:scale-105">
              <Building2 className="h-5 w-5 text-[#60A5FA]" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-[#0F172A] leading-none">
                HavenKey
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2563EB] mt-0.5 whitespace-nowrap">
                Luxury Realty
              </span>
            </div>
          </Link>

          {/* Desktop Nav (lg+ only, >= 1024px) */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/listings" && pathname === "/listings";
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "whitespace-nowrap text-sm font-medium transition-colors hover:text-[#2563EB]",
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
                  "whitespace-nowrap text-sm font-medium transition-colors hover:text-[#2563EB]",
                  pathname === "/tours"
                    ? "text-[#2563EB] font-semibold"
                    : "text-slate-600"
                )}
              >
                My Tours
              </Link>
            )}
          </nav>

          {/* Desktop Right Actions (lg+ only) */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {profile?.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#2563EB] hover:bg-blue-100 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Portal
              </Link>
            )}

            <Link
              href="/favorites"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100 transition-colors"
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
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Account menu"
                  className="flex min-h-[38px] items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A] text-[11px] font-bold text-white">
                    {initials}
                  </span>
                  <span className="hidden xl:inline max-w-[130px] truncate">
                    {displayName}
                  </span>
                  {profile?.role === "admin" && (
                    <span className="rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      ADMIN
                    </span>
                  )}
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-xs font-bold text-[#0F172A]">
                        {displayName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      href="/favorites"
                      className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Heart className="h-3.5 w-3.5 text-rose-500" />
                      Saved Residences ({favoriteIds.length})
                    </Link>
                    <Link
                      href="/tours"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <CalendarCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                      My Tour Requests
                    </Link>
                    {profile?.role === "admin" && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#2563EB] hover:bg-blue-50"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Admin Portal
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-slate-100 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/auth">
                <Button variant="accent" size="sm" className="rounded-lg gap-1.5 whitespace-nowrap">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In / Demo
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile & Tablet Actions (< 1024px) */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/favorites"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Saved homes"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  favoriteIds.length > 0 ? "fill-rose-500 text-rose-500" : ""
                )}
              />
              {favoriteIds.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white tabular-nums">
                  {favoriteIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE & TABLET OVERLAY DRAWER (< 1024px) */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Menu"
        side="right"
      >
        <div className="flex h-full flex-col justify-between p-4">
          <div className="space-y-5">
            {/* Identity Card */}
            {user && (
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-[#0F172A]">
                      {displayName}
                    </p>
                    {profile?.role === "admin" && (
                      <span className="rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
            )}

            {/* Explore */}
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Explore
              </p>
              <div className="mt-1.5 space-y-0.5">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>

            {/* My Account */}
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                My Account
              </p>
              <div className="mt-1.5 space-y-0.5">
                <Link
                  href="/favorites"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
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
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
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
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-xl bg-blue-50 px-3 py-2.5 text-sm font-bold text-[#2563EB]"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      Admin Portal
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            {user ? (
              <Button
                variant="outline"
                onClick={handleSignOut}
                className="min-h-[44px] w-full justify-center gap-2 text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            ) : (
              <Link href="/auth" onClick={() => setDrawerOpen(false)}>
                <Button
                  variant="accent"
                  className="min-h-[44px] w-full justify-center gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In / 1-Click Demo
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}
