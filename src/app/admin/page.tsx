"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  PlusCircle,
  ArrowRight,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  fetchAllAdminLeads,
  fetchAllAdminProperties,
  updateAdminLead,
} from "@/lib/data/admin";
import type { TourRequestRecord } from "@/lib/data/tours";
import type { Property } from "@/lib/types/domain";
import { formatINR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<TourRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [props, allLeads] = await Promise.all([
        fetchAllAdminProperties(),
        fetchAllAdminLeads(),
      ]);
      if (!cancelled) {
        setProperties(props);
        setLeads(allLeads);
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeListings = properties.filter((p) => p.status === "active");
  const activeSaleVolume = activeListings
    .filter((p) => p.listingType === "sale")
    .reduce((sum, p) => sum + p.price, 0);
  const pendingLeads = leads.filter((l) => l.status === "pending");
  const confirmedLeads = leads.filter((l) => l.status === "confirmed");

  const handleQuickLeadStatus = async (
    leadId: string,
    status: "confirmed" | "cancelled"
  ) => {
    const res = await updateAdminLead(leadId, { status });
    if (!res.ok) {
      toast.error(res.error ?? "Failed to update lead");
      return;
    }
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status } : l))
    );
    toast.success(`Tour request marked as ${status}`);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Executive Overview
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
            Advisor Dashboard
          </h1>
        </div>
        <Link href="/admin/listings/new">
          <Button variant="accent" className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Add New Residence
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Active Listings",
            value: loading ? "—" : String(activeListings.length),
            sub: `${properties.length} total in catalog`,
            icon: Building2,
            color: "text-[#2563EB] bg-blue-50",
          },
          {
            label: "Active Sale Portfolio",
            value: loading ? "—" : formatINR(activeSaleVolume),
            sub: "Combined active sale value",
            icon: IndianRupee,
            color: "text-emerald-700 bg-emerald-50",
          },
          {
            label: "Pending Tour Leads",
            value: loading ? "—" : String(pendingLeads.length),
            sub: "Awaiting advisor confirmation",
            icon: Clock,
            color: "text-amber-700 bg-amber-50",
          },
          {
            label: "Confirmed Viewings",
            value: loading ? "—" : String(confirmedLeads.length),
            sub: `${leads.length} total inquiries`,
            icon: CalendarCheck,
            color: "text-[#0F172A] bg-slate-100",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">
                  {kpi.label}
                </p>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Leads & Quick Inventory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Tour Requests */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-[#0F172A]">
              Recent Tour Inquiries
            </h2>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Loading inquiries...
            </p>
          ) : leads.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No tour inquiries yet. Submit a viewing request on any residence to
              see it appear here live.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {leads.slice(0, 5).map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#0F172A] truncate">
                        {lead.buyerName}
                      </p>
                      <Badge
                        variant={
                          lead.status === "confirmed"
                            ? "success"
                            : lead.status === "pending"
                              ? "warning"
                              : lead.status === "completed"
                                ? "accent"
                                : "muted"
                        }
                      >
                        {lead.status}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {lead.property?.title ?? "Property Inquiry"}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums">
                      {lead.preferredDate} • {lead.preferredTimeSlot} •{" "}
                      {lead.buyerPhone}
                    </p>
                  </div>

                  {lead.status === "pending" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleQuickLeadStatus(lead.id, "confirmed")
                        }
                        className="gap-1 text-emerald-700 hover:bg-emerald-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleQuickLeadStatus(lead.id, "cancelled")
                        }
                        className="gap-1 text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Inventory Summary by City */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-[#0F172A]">
              Portfolio by City
            </h2>
            <Link
              href="/admin/listings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              All listings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {Object.entries(
              properties.reduce<Record<string, number>>((acc, p) => {
                acc[p.city] = (acc[p.city] ?? 0) + 1;
                return acc;
              }, {})
            )
              .sort((a, b) => b[1] - a[1])
              .map(([city, count]) => {
                const pct =
                  properties.length > 0
                    ? Math.round((count / properties.length) * 100)
                    : 0;
                return (
                  <div key={city}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{city}</span>
                      <span className="text-[#0F172A] tabular-nums">
                        {count} {count === 1 ? "listing" : "listings"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#2563EB]"
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      </div>
    </div>
  );
}
