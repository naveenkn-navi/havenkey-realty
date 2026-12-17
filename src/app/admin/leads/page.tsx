"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  UserCheck,
  Video,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { fetchAllAdminLeads, updateAdminLead } from "@/lib/data/admin";
import type { TourRequestRecord } from "@/lib/data/tours";
import type { TourStatus } from "@/lib/types/domain";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STATUS_TABS: Array<{ value: TourStatus | "all"; label: string }> = [
  { value: "all", label: "All Leads" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<TourRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<TourStatus | "all">("all");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const rows = await fetchAllAdminLeads();
      if (!cancelled) {
        setLeads(rows);
        const initialNotes: Record<string, string> = {};
        rows.forEach((r) => {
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

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
          Client Concierge
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
          Leads &amp; Tour Requests
        </h1>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer",
              statusFilter === tab.value
                ? "border-[#0F172A] bg-[#0F172A] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leads List */}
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

                {/* Status Actions */}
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
                      Mark Completed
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

              {/* Advisor Internal Notes */}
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
    </div>
  );
}
