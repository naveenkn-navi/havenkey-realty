"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Mail,
  MessageSquare,
  Phone,
  UserCheck,
  Video,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  fetchAllAdminLeads,
  fetchAllAdminProperties,
  updateAdminLead,
} from "@/lib/data/admin";
import {
  fetchAllAdminContacts,
  updateAdminContactStatus,
  type ContactInquiryRecord,
  type ContactStatus,
} from "@/lib/data/contact";
import type { TourRequestRecord } from "@/lib/data/tours";
import type { Property, TourStatus } from "@/lib/types/domain";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type LeadsSection = "tours" | "contacts" | "analytics";

const STATUS_TABS: Array<{ value: TourStatus | "all"; label: string }> = [
  { value: "all", label: "All Leads" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function csvEscape(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

function downloadCsv(filename: string, rows: string[][]) {
  const content = rows.map((r) => r.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminLeadsPage() {
  const [section, setSection] = useState<LeadsSection>("tours");
  const [leads, setLeads] = useState<TourRequestRecord[]>([]);
  const [contacts, setContacts] = useState<ContactInquiryRecord[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<TourStatus | "all">("all");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [tourRows, contactRows, propRows] = await Promise.all([
        fetchAllAdminLeads(),
        fetchAllAdminContacts(),
        fetchAllAdminProperties(),
      ]);
      if (!cancelled) {
        setLeads(tourRows);
        setContacts(contactRows);
        setProperties(propRows);
        const initialNotes: Record<string, string> = {};
        tourRows.forEach((r) => {
          initialNotes[r.id] = r.agentNotes ?? "";
        });
        setNotesDraft(initialNotes);
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLeads = useMemo(() => {
    if (statusFilter === "all") return leads;
    return leads.filter((l) => l.status === statusFilter);
  }, [leads, statusFilter]);

  const handleUpdateStatus = async (id: string, status: TourStatus) => {
    const res = await updateAdminLead(id, { status });
    if (!res.ok) {
      toast.error(res.error ?? "Failed to update lead status");
      return;
    }
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
    toast.success(`Tour status updated to ${status}`);
  };

  const handleSaveNotes = async (id: string) => {
    const note = notesDraft[id] ?? "";
    const res = await updateAdminLead(id, { agent_notes: note });
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save advisor note");
      return;
    }
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, agentNotes: note } : l))
    );
    toast.success("Advisor note saved");
  };

  const handleContactStatus = async (id: string, status: ContactStatus) => {
    const res = await updateAdminContactStatus(id, status);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to update contact status");
      return;
    }
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    toast.success(`Contact marked as ${status}`);
  };

  const handleExportCsv = () => {
    if (section === "contacts") {
      if (contacts.length === 0) {
        toast.error("No contact inquiries to export");
        return;
      }
      downloadCsv("havenkey-contact-inquiries.csv", [
        ["Name", "Email", "Phone", "Topic", "Status", "Message", "Created At"],
        ...contacts.map((c) => [
          c.fullName,
          c.email,
          c.phone,
          c.inquiryType,
          c.status,
          c.message,
          c.createdAt,
        ]),
      ]);
      toast.success(`Exported ${contacts.length} contact inquiries to CSV`);
      return;
    }

    if (filteredLeads.length === 0) {
      toast.error("No tour leads to export");
      return;
    }
    downloadCsv("havenkey-tour-leads.csv", [
      [
        "Buyer Name",
        "Email",
        "Phone",
        "Property",
        "City",
        "Tour Type",
        "Preferred Date",
        "Time Slot",
        "Status",
        "Advisor Notes",
      ],
      ...filteredLeads.map((l) => [
        l.buyerName,
        l.buyerEmail,
        l.buyerPhone,
        l.property?.title ?? "",
        l.property?.city ?? "",
        l.tourType,
        l.preferredDate,
        l.preferredTimeSlot,
        l.status,
        l.agentNotes ?? "",
      ]),
    ]);
    toast.success(`Exported ${filteredLeads.length} tour leads to CSV`);
  };

  // Analytics derivations
  const tourStatusCounts = useMemo(() => {
    const counts: Record<TourStatus, number> = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    leads.forEach((l) => {
      counts[l.status] = (counts[l.status] ?? 0) + 1;
    });
    return counts;
  }, [leads]);

  const inPersonCount = leads.filter((l) => l.tourType === "in_person").length;
  const videoCount = leads.filter((l) => l.tourType === "video_chat").length;

  const cityPortfolio = useMemo(() => {
    const map: Record<string, { count: number; value: number }> = {};
    properties
      .filter((p) => p.listingType === "sale" && p.status === "active")
      .forEach((p) => {
        if (!map[p.city]) map[p.city] = { count: 0, value: 0 };
        map[p.city].count += 1;
        map[p.city].value += p.price;
      });
    return Object.entries(map).sort((a, b) => b[1].value - a[1].value);
  }, [properties]);

  const maxCityValue = cityPortfolio[0]?.[1].value || 1;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header + Export CSV */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Client Concierge
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
            Leads, Inquiries &amp; Analytics
          </h1>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          className="min-h-[40px] gap-2 self-start sm:self-auto bg-white"
        >
          <Download className="h-4 w-4 text-[#2563EB]" />
          Export CSV
        </Button>
      </div>

      {/* Top Section Tabs: Tour Requests | Contact Messages | Analytics */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {(
          [
            {
              id: "tours",
              label: `Tour Requests (${leads.length})`,
              icon: Calendar,
            },
            {
              id: "contacts",
              label: `Contact Messages (${contacts.length})`,
              icon: MessageSquare,
            },
            { id: "analytics", label: "Analytics", icon: BarChart3 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer",
                active
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: TOUR REQUESTS */}
      {section === "tours" && (
        <>
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                  statusFilter === tab.value
                    ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Loading tour inquiries...
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No tour inquiries in this status.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[#0F172A]">
                          {lead.buyerName}
                        </h2>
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
                          {lead.status.toUpperCase()}
                        </Badge>
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          {lead.tourType === "in_person" ? (
                            <>
                              <UserCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                              In-Person
                            </>
                          ) : (
                            <>
                              <Video className="h-3.5 w-3.5 text-[#2563EB]" />
                              Video Tour
                            </>
                          )}
                        </span>
                      </div>

                      {lead.property && (
                        <Link
                          href={`/properties/${lead.property.slug}`}
                          className="block text-sm font-semibold text-[#2563EB] hover:underline"
                        >
                          {lead.property.title} ({lead.property.city})
                        </Link>
                      )}

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {lead.preferredDate}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {lead.preferredTimeSlot}
                        </span>
                        <a
                          href={`tel:${lead.buyerPhone}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#0F172A]"
                        >
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {lead.buyerPhone}
                        </a>
                        <a
                          href={`mailto:${lead.buyerEmail}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#0F172A]"
                        >
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {lead.buyerEmail}
                        </a>
                      </div>

                      {lead.message && (
                        <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 border border-slate-100">
                          &ldquo;{lead.message}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center shrink-0">
                      {lead.status !== "confirmed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(lead.id, "confirmed")}
                          className="gap-1 text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm
                        </Button>
                      )}
                      {lead.status !== "completed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(lead.id, "completed")}
                          className="gap-1 text-[#2563EB] hover:bg-blue-50"
                        >
                          Completed
                        </Button>
                      )}
                      {lead.status !== "cancelled" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(lead.id, "cancelled")}
                          className="gap-1 text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={notesDraft[lead.id] ?? ""}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({
                          ...prev,
                          [lead.id]: e.target.value,
                        }))
                      }
                      placeholder="Add private advisor note (visible to buyer on My Tours)..."
                      className="h-9 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    <Button
                      size="sm"
                      variant="subtle"
                      onClick={() => handleSaveNotes(lead.id)}
                    >
                      Save Note
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* SECTION 2: CONTACT MESSAGES */}
      {section === "contacts" && (
        <div className="space-y-4">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Loading contact inquiries...
            </div>
          ) : contacts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No general contact inquiries yet. Submissions from{" "}
              <Link href="/contact" className="font-semibold text-[#2563EB] hover:underline">
                /contact
              </Link>{" "}
              will appear here.
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {c.fullName}
                      </h2>
                      <Badge
                        variant={
                          c.status === "resolved"
                            ? "success"
                            : c.status === "contacted"
                              ? "accent"
                              : "warning"
                        }
                      >
                        {c.status.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">{c.inquiryType}</Badge>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex items-center gap-1.5 hover:text-[#0F172A]"
                      >
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {c.phone}
                      </a>
                      <a
                        href={`mailto:${c.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-[#0F172A]"
                      >
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {c.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {c.status !== "contacted" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleContactStatus(c.id, "contacted")}
                      >
                        Mark Contacted
                      </Button>
                    )}
                    {c.status !== "resolved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleContactStatus(c.id, "resolved")}
                        className="text-emerald-700 hover:bg-emerald-50"
                      >
                        Resolve
                      </Button>
                    )}
                  </div>
                </div>

                <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 border border-slate-100">
                  {c.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION 3: ANALYTICS CHARTS */}
      {section === "analytics" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chart 1: Leads by Status */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Tour Pipeline by Status
              </h2>
              <p className="text-xs text-slate-500">
                Live breakdown across {leads.length} total tour requests
              </p>
            </div>

            <div className="space-y-3">
              {(
                [
                  { key: "pending", label: "Pending", color: "bg-amber-400" },
                  {
                    key: "confirmed",
                    label: "Confirmed",
                    color: "bg-emerald-500",
                  },
                  {
                    key: "completed",
                    label: "Completed",
                    color: "bg-[#2563EB]",
                  },
                  { key: "cancelled", label: "Cancelled", color: "bg-slate-400" },
                ] as const
              ).map((item) => {
                const count = tourStatusCounts[item.key];
                const pct =
                  leads.length > 0
                    ? Math.round((count / leads.length) * 100)
                    : 0;
                return (
                  <div key={item.key}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{item.label}</span>
                      <span className="text-[#0F172A] tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className={cn("h-full rounded-full transition-all", item.color)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tour Mode Split */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">In-Person vs. Video Tours</span>
                <span className="text-[#0F172A] tabular-nums">
                  {inPersonCount} In-Person • {videoCount} Video
                </span>
              </div>
              <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{
                    width: `${
                      leads.length > 0
                        ? (inPersonCount / leads.length) * 100
                        : 50
                    }%`,
                  }}
                  className="bg-[#0F172A]"
                />
                <div
                  style={{
                    width: `${
                      leads.length > 0 ? (videoCount / leads.length) * 100 : 50
                    }%`,
                  }}
                  className="bg-[#2563EB]"
                />
              </div>
            </div>
          </div>

          {/* Chart 2: Active Sale Portfolio Value by City */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Active Sale Inventory Value by City
              </h2>
              <p className="text-xs text-slate-500">
                Combined asking value across active listings
              </p>
            </div>

            <div className="space-y-3">
              {cityPortfolio.map(([city, stats]) => {
                const pct = Math.round((stats.value / maxCityValue) * 100);
                return (
                  <div key={city}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">
                        {city}{" "}
                        <span className="text-slate-400 font-normal">
                          ({stats.count})
                        </span>
                      </span>
                      <span className="text-[#0F172A] tabular-nums">
                        {formatINR(stats.value)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#2563EB]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
