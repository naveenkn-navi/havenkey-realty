"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  CalendarCheck,
  Clock,
  LogIn,
  MapPin,
  UserCheck,
  Video,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import {
  cancelMyTourRequest,
  fetchMyTourRequests,
  type TourRequestRecord,
} from "@/lib/data/tours";
import { formatINR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function MyToursPage() {
  const { user, loading: authLoading } = useAuth();
  const [tours, setTours] = useState<TourRequestRecord[]>([]);
  const [fetching, setFetching] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;

    let cancelled = false;
    const load = async () => {
      setFetching(true);
      const rows = await fetchMyTourRequests(user.id);
      if (!cancelled) {
        setTours(rows);
        setFetching(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const loading = authLoading || fetching;

  const handleCancel = async (tourId: string) => {
    setCancellingId(tourId);
    const res = await cancelMyTourRequest(tourId);
    setCancellingId(null);

    if (!res.ok) {
      toast.error(res.error ?? "Unable to cancel tour request");
      return;
    }

    setTours((prev) =>
      prev.map((t) => (t.id === tourId ? { ...t, status: "cancelled" } : t))
    );
    toast.success("Tour request cancelled");
  };

  if (!authLoading && !user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CalendarCheck className="mx-auto h-10 w-10 text-[#2563EB]" />
          <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
            Sign in to view your Tour Requests
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Use the 1-Click Demo Buyer Login or your personal account to track
            scheduled viewings and advisor confirmations.
          </p>
          <Link href="/auth" className="mt-6 inline-block">
            <Button variant="accent" className="gap-2">
              <LogIn className="h-4 w-4" />
              Go to Sign In / Demo
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Private Viewings
            </p>
            <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              My Tour Requests
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track confirmation status for your upcoming in-person and video
              walkthroughs.
            </p>
          </div>
          <Link href="/listings">
            <Button variant="outline" size="sm">
              Browse More Residences
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : tours.length === 0 ? (
          <div className="mx-auto my-16 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
              No tour requests yet
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Open any residence and submit the Schedule a Private Viewing form
              to see your appointments here.
            </p>
            <Link href="/listings" className="mt-5 inline-block">
              <Button variant="accent">Explore Residences</Button>
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {tours.map((tour) => (
              <div
                key={tour.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {tour.property?.coverUrl && (
                    <Link
                      href={`/properties/${tour.property.slug}`}
                      className="relative h-24 w-full sm:w-36 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                    >
                      <Image
                        src={tour.property.coverUrl}
                        alt={tour.property.title}
                        fill
                        sizes="144px"
                        className="object-cover"
                      />
                    </Link>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          tour.status === "confirmed"
                            ? "success"
                            : tour.status === "pending"
                              ? "warning"
                              : tour.status === "completed"
                                ? "accent"
                                : "muted"
                        }
                      >
                        {tour.status.charAt(0).toUpperCase() +
                          tour.status.slice(1)}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                        {tour.tourType === "in_person" ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                            In-Person Tour
                          </>
                        ) : (
                          <>
                            <Video className="h-3.5 w-3.5 text-[#2563EB]" />
                            Video Walkthrough
                          </>
                        )}
                      </span>
                    </div>

                    {tour.property ? (
                      <Link
                        href={`/properties/${tour.property.slug}`}
                        className="mt-1.5 block text-base font-bold text-[#0F172A] hover:text-[#2563EB]"
                      >
                        {tour.property.title}
                      </Link>
                    ) : (
                      <p className="mt-1.5 text-base font-bold text-[#0F172A]">
                        Residence Viewing
                      </p>
                    )}

                    {tour.property && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                        {tour.property.neighborhood}, {tour.property.city} •{" "}
                        <span className="font-bold text-[#0F172A] tabular-nums">
                          {formatINR(
                            tour.property.price,
                            tour.property.listingType
                          )}
                        </span>
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {tour.preferredDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {tour.preferredTimeSlot}
                      </span>
                    </div>

                    {tour.agentNotes && (
                      <p className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600 border border-slate-100">
                        <strong>Advisor Note:</strong> {tour.agentNotes}
                      </p>
                    )}
                  </div>
                </div>

                {tour.status === "pending" && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={cancellingId === tour.id}
                    onClick={() => handleCancel(tour.id)}
                    className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 shrink-0"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {cancellingId === tour.id
                      ? "Cancelling..."
                      : "Cancel Request"}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
