"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { SITE_CONFIG } from "@/config/site";
import { submitContactInquiry } from "@/lib/data/contact";
import {
  contactInquirySchema,
  type ContactInquiryValues,
} from "@/lib/validations/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInquiryValues>({
    resolver: zodResolver(contactInquirySchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      inquiryType: "buying",
      message: "",
    },
  });

  const onSubmit = async (values: ContactInquiryValues) => {
    const res = await submitContactInquiry(values);
    if (!res.ok) {
      toast.error(res.error ?? "Unable to send inquiry right now");
      return;
    }
    setSubmitted(true);
    reset();
    toast.success("Thank you! Our Private Client Desk will contact you shortly.");
  };

  const whatsappHref = `https://wa.me/${SITE_CONFIG.whatsappNumber.replace(
    /[^0-9]/g,
    ""
  )}?text=${encodeURIComponent(SITE_CONFIG.whatsappDefaultMessage)}`;

  return (
    <div className="bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Private Client Advisory
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            Contact {SITE_CONFIG.fullBrandName}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Speak with a RERA-registered advisor for private viewings, bespoke
            property shortlists, NRI acquisition guidance, or corporate leases.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT: CONTACT CARDS */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Flagship Advisory Lounge
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {SITE_CONFIG.officeAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Direct Advisory Line
                  </h2>
                  <a
                    href={`tel:${SITE_CONFIG.contactPhone}`}
                    className="mt-1 block text-xs font-semibold text-[#2563EB] hover:underline tabular-nums"
                  >
                    {SITE_CONFIG.contactPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">Email</h2>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="mt-1 block text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Advisory Hours
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Mon – Sun • 9:30 AM – 8:00 PM IST
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#20BD5A] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat Instantly on WhatsApp
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
              <span>
                <strong>{SITE_CONFIG.reraBadgeText}:</strong> All listed
                residences undergo title &amp; RERA verification before private
                tour scheduling.
              </span>
            </div>
          </div>

          {/* RIGHT: CONTACT FORM */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs lg:col-span-7">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
                  Inquiry Received
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                  Our Private Client Desk has logged your request. An advisor
                  will reach out within 2 business hours.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Send a Message to Our Advisors
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Full Name
                    </label>
                    <Input
                      className="mt-1"
                      placeholder="Rohan Kapoor"
                      {...register("fullName")}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <Input
                      type="tel"
                      className="mt-1"
                      placeholder="+91 98XXX XXXXX"
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      className="mt-1"
                      placeholder="you@example.com"
                      {...register("email")}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Inquiry Topic
                    </label>
                    <select
                      {...register("inquiryType")}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="buying">Buying a Residence</option>
                      <option value="leasing">Executive / Corporate Lease</option>
                      <option value="nri_advisory">NRI Property Advisory</option>
                      <option value="general">General Consultation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    How can we help?
                  </label>
                  <textarea
                    rows={4}
                    {...register("message")}
                    placeholder="Tell us your preferred city, BHK configuration, budget range, or questions..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  disabled={isSubmitting}
                  className="min-h-[44px] w-full sm:w-auto"
                >
                  {isSubmitting ? "Sending..." : "Submit Inquiry"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
