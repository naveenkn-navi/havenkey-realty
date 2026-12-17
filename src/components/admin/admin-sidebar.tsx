"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarClock,
  LayoutDashboard,
  ListChecks,
  Menu,
  PlusCircle,
  ShieldCheck,
  X,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/listings", label: "Listings Manager", icon: ListChecks },
  { href: "/admin/listings/new", label: "Add Residence", icon: PlusCircle },
  { href: "/admin/leads", label: "Leads & Tours", icon: CalendarClock },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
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

        <nav className="mt-5 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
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

      <div className="border-t border-slate-200 pt-4">
        <Link
          href="/listings"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Site
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[#2563EB]" />
          <span className="text-sm font-bold text-[#0F172A]">
            Agent / Admin Portal
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-slate-200 bg-white lg:hidden">
          {navContent}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{navContent}</div>
      </aside>
    </>
  );
}
