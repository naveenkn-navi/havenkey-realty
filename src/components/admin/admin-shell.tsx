"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  ChevronDown,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { Drawer } from "@/components/ui/drawer";

const ADMIN_NAV = [
  {
    href: "/admin",
    label: "Overview",
    shortLabel: "Overview",
    icon: LayoutDashboard,
    isActive: (p: string) => p === "/admin",
  },
  {
    href: "/admin/listings",
    label: "Listings Manager",
    shortLabel: "Listings",
    icon: ListChecks,
    isActive: (p: string) =>
      p === "/admin/listings" ||
      (p.startsWith("/admin/listings/") && p !== "/admin/listings/new"),
  },
  {
    href: "/admin/listings/new",
    label: "Add Residence",
    shortLabel: "Add",
    icon: PlusCircle,
    isActive: (p: string) => p === "/admin/listings/new",
  },
  {
    href: "/admin/leads",
    label: "Leads & Tours",
    shortLabel: "Leads",
    icon: CalendarClock,
    isActive: (p: string) => p.startsWith("/admin/leads"),
  },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "AD").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;
  const menuOpen = menuPath === pathname;
  const setDrawerOpen = (open: boolean) => setDrawerPath(open ? pathname : null);
  const setMenuOpen = (open: boolean) => setMenuPath(open ? pathname : null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuPath(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    await signOut();
    setDrawerOpen(false);
    setMenuOpen(false);
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

  const displayName = profile?.fullName || user?.email || "Advisor";
  const initials = getInitials(profile?.fullName, user?.email);

  const navList = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-3.5 py-3 text-white">
          <ShieldCheck className="h-5 w-5 text-[#60A5FA]" />
          <div>
            <p className="text-xs font-bold leading-none">Agent Portal</p>
            <p className="mt-1 text-[10px] text-slate-300">
              HavenKey CRM &amp; Inventory
            </p>
          </div>
        </div>

        <nav className="mt-5 space-y-1" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-blue-50 text-[#2563EB]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-slate-200 pt-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F8FAFC]">
      {/* SINGLE DEDICATED ADMIN TOP BAR */}
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="hidden md:flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-xs">
              <Building2 className="h-5 w-5 text-[#60A5FA]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-bold tracking-tight text-[#0F172A] leading-none">
                HavenKey
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2563EB]">
                Agent Portal
              </span>
            </div>
          </Link>
        </div>

        {/* Account Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label="Admin account menu"
            className="flex min-h-[40px] items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-xs font-semibold text-[#0F172A] hover:bg-slate-100 cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A] text-[11px] font-bold text-white">
              {initials}
            </span>
            <span className="hidden sm:inline max-w-[140px] truncate">
              {displayName}
            </span>
            <span className="rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-bold text-white">
              ADMIN
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-xs font-bold text-[#0F172A]">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user?.email}
                </p>
              </div>
              <Link
                href="/"
                className="mt-1 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span>View Public Site</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* BODY: PERSISTENT SIDEBAR (lg+) + MAIN CONTENT */}
      <div className="flex flex-1">
        <aside className="hidden lg:block w-60 shrink-0 border-r border-slate-200 bg-white">
          <div className="sticky top-16 h-[calc(100dvh-4rem)] overflow-y-auto">
            {navList()}
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 pb-24 sm:p-6 md:pb-8 lg:p-8">
          {children}
        </main>
      </div>

      {/* MOBILE & TABLET OVERLAY DRAWER (< lg) */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Agent Portal"
        side="left"
      >
        {navList(() => setDrawerOpen(false))}
      </Drawer>

      {/* MOBILE PERSISTENT BOTTOM TAB BAR (< md) */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.isActive(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors",
                active ? "text-[#2563EB]" : "text-slate-500 hover:text-slate-900"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  active ? "text-[#2563EB]" : "text-slate-400"
                )}
              />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
