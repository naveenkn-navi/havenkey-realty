"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calendar,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  Video,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { AgentProfile } from "@/lib/types/domain";
import {
  tourInquirySchema,
  type TourInquiryValues,
} from "@/lib/validations/tour";
import { submitTourRequest } from "@/lib/data/tours";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TourInquiryFormProps {
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
  agent: AgentProfile;
}

const TIME_SLOTS = ["10:00 AM", "1:00 PM", "4:00 PM", "6:00 PM"];

function getTomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

export function TourInquiryForm({
  propertyId,
  propertySlug,
  propertyTitle,
  agent,
}: TourInquiryFormProps) {
  const { user, profile } = useAuth();
  const [submittedData, setSubmittedData] = useState<TourInquiryValues | null>(
    null
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TourInquiryValues>({
    resolver: zodResolver(tourInquirySchema),
    defaultValues: {
      tourType: "in_person",
      preferredDate: getTomorrowDateString(),
      preferredTimeSlot: "10:00 AM",
      buyerName: "",
      buyerEmail: "",
      buyerPhone: "",
      message: `I would like to schedule a private viewing for "${propertyTitle}".`,
    },
  });

  useEffect(() => {
    if (profile) {
      if (profile.fullName) setValue("buyerName", profile.fullName);
      if (profile.email) setValue("buyerEmail", profile.email);
      if (profile.phone) setValue("buyerPhone", profile.phone);
    }
  }, [profile, setValue]);

  const tourType = useWatch({ control, name: "tourType" });
  const preferredTimeSlot = useWatch({ control, name: "preferredTimeSlot" });

  const onSubmit = async (values: TourInquiryValues) => {
    const res = await submitTourRequest({
      propertyId,
      propertySlug,
      userId: user?.id ?? null,
      buyerName: values.buyerName,
      buyerEmail: values.buyerEmail,
      buyerPhone: values.buyerPhone,
      tourType: values.tourType,
      preferredDate: values.preferredDate,
      preferredTimeSlot: values.preferredTimeSlot,
      message: values.message,
    });

    if (!res.ok) {
      toast.error(res.error ?? "Could not submit tour request");
      return;
    }

    setSubmittedData(values);
    toast.success("Private tour request saved! Your advisor will confirm shortly.");
  };

  return (
    <aside
      id="tour-inquiry"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {/* Advisor Header */}
      <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
          <Image
            src={agent.avatarUrl}
            alt={agent.fullName}
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-[#0F172A]">
              {agent.fullName}
            </h3>
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB]" />
          </div>
          <p className="text-xs font-medium text-slate-500">{agent.title}</p>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-400 tabular-nums">
            RERA: {agent.reraId}
          </p>
        </div>
      </div>

      {/* Quick Direct Contact */}
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <a
          href={`tel:${agent.phone}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <Phone className="h-3.5 w-3.5 text-[#2563EB]" />
          Call Advisor
        </a>
        <a
          href={`mailto:${agent.email}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <Mail className="h-3.5 w-3.5 text-[#2563EB]" />
          Email
        </a>
      </div>

      {submittedData ? (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h4 className="mt-3 text-base font-bold text-[#0F172A]">
            Viewing Request Received
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {agent.fullName} has received your{" "}
            <strong className="text-[#0F172A]">
              {submittedData.tourType === "in_person"
                ? "In-Person"
                : "Video Walkthrough"}
            </strong>{" "}
            request for{" "}
            <strong className="text-[#0F172A]">
              {submittedData.preferredDate}
            </strong>{" "}
            at{" "}
            <strong className="text-[#0F172A]">
              {submittedData.preferredTimeSlot}
            </strong>
            .
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {user && (
              <Link href="/tours">
                <Button variant="accent" size="sm">
                  View My Tours
                </Button>
              </Link>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSubmittedData(null)}
            >
              Schedule Another
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <h4 className="text-sm font-bold text-[#0F172A]">
            Schedule a Private Viewing
          </h4>

          {/* Tour Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setValue("tourType", "in_person")}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer",
                tourType === "in_person"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <UserCheck className="h-3.5 w-3.5" />
              In-Person
            </button>
            <button
              type="button"
              onClick={() => setValue("tourType", "video_chat")}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer",
                tourType === "video_chat"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Video className="h-3.5 w-3.5" />
              Video Tour
            </button>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-600">
              Preferred Date
            </label>
            <div className="relative mt-1">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="date"
                min={getTomorrowDateString()}
                className="pl-9"
                {...register("preferredDate")}
              />
            </div>
            {errors.preferredDate && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.preferredDate.message}
              </p>
            )}
          </div>

          {/* Time Slots */}
          <div>
            <label className="block text-xs font-semibold text-slate-600">
              Preferred Time Slot
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setValue("preferredTimeSlot", slot)}
                  className={cn(
                    "rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer tabular-nums",
                    preferredTimeSlot === slot
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Inputs */}
          <div>
            <Input
              placeholder="Full Name"
              {...register("buyerName")}
              aria-label="Full Name"
            />
            {errors.buyerName && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.buyerName.message}
              </p>
            )}
          </div>

          <div>
            <Input
              type="email"
              placeholder="Email Address"
              {...register("buyerEmail")}
              aria-label="Email Address"
            />
            {errors.buyerEmail && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.buyerEmail.message}
              </p>
            )}
          </div>

          <div>
            <Input
              type="tel"
              placeholder="Phone (+91 98XXX XXXXX)"
              {...register("buyerPhone")}
              aria-label="Phone Number"
            />
            {errors.buyerPhone && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.buyerPhone.message}
              </p>
            )}
          </div>

          <div>
            <textarea
              rows={3}
              {...register("message")}
              aria-label="Message"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Submitting..." : "Request Private Tour"}
          </Button>
        </form>
      )}
    </aside>
  );
}
