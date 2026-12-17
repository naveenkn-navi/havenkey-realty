"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Building2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AuthPage() {
  const { refreshAuth } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"buyer" | "admin" | null>(null);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        await refreshAuth();
        toast.success("Welcome back to HavenKey Realty");
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/");
        return;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || "Private Client" },
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (data.session) {
          await refreshAuth();
          toast.success("Account created! Welcome to HavenKey Realty.");
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/");
        } else {
          toast.success(
            "Check your email to confirm your account before signing in."
          );
          setMode("signin");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: "buyer" | "admin") => {
    setDemoLoading(role);
    const supabase = createClient();
    const demoEmail =
      role === "admin" ? "admin@havenkey.demo" : "buyer@havenkey.demo";
    const demoPassword =
      role === "admin" ? "HavenKeyAdmin!2026" : "HavenKeyDemo!2026";

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword,
      });

      if (error) {
        toast.error(
          "Demo accounts not provisioned yet. Run supabase/demo_users.sql in your Supabase SQL Editor."
        );
        return;
      }

      await refreshAuth();
      toast.success(
        role === "admin"
          ? "Signed in as Demo Principal Advisor (Admin)"
          : "Signed in as Demo Private Buyer"
      );
      window.location.assign(role === "admin" ? "/admin" : "/");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* LEFT ARCHITECTURAL PANEL */}
        <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0F172A] p-8 text-white">
          <Image
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
            alt="Luxury interior"
            fill
            className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/75 via-[#0F172A]/65 to-[#0F172A]/95" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
              <Building2 className="h-5 w-5 text-[#60A5FA]" />
            </div>
            <span className="text-base font-bold tracking-tight">
              HavenKey Realty
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Private Client &amp; Advisor Portal
            </span>
            <h1 className="font-display text-3xl font-semibold leading-tight">
              Save your shortlist, track tour requests, or manage luxury
              inventory.
            </h1>
            <p className="text-xs leading-relaxed text-slate-300">
              Protected by Supabase Auth and PostgreSQL Row Level Security
              (RLS). Use the 1-click demo accounts on the right to explore both
              Buyer and Agent/Admin experiences immediately.
            </p>
          </div>
        </div>

        {/* RIGHT FORM + DEMO PANEL */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          {/* 1-CLICK DEMO LOGIN PANEL */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              <KeyRound className="h-4 w-4" />
              Portfolio Demo — 1-Click Login
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Explore role-based access instantly without typing credentials.
            </p>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                disabled={demoLoading !== null}
                onClick={() => handleDemoLogin("buyer")}
                className="justify-start gap-2.5 bg-white border-slate-200 hover:border-[#2563EB]"
              >
                <User className="h-4 w-4 text-[#2563EB]" />
                <div className="text-left">
                  <div className="text-xs font-bold text-[#0F172A]">
                    {demoLoading === "buyer" ? "Signing in..." : "Demo Buyer Login"}
                  </div>
                  <div className="text-[10px] font-normal text-slate-500">
                    Favorites &amp; My Tours
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="default"
                disabled={demoLoading !== null}
                onClick={() => handleDemoLogin("admin")}
                className="justify-start gap-2.5"
              >
                <ShieldCheck className="h-4 w-4 text-[#60A5FA]" />
                <div className="text-left">
                  <div className="text-xs font-bold text-white">
                    {demoLoading === "admin" ? "Signing in..." : "Demo Admin Login"}
                  </div>
                  <div className="text-[10px] font-normal text-slate-300">
                    Listings &amp; Leads CRM
                  </div>
                </div>
              </Button>
            </div>
          </div>

          {/* TABS */}
          <div className="mt-7 flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={cn(
                "flex-1 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer",
                mode === "signin"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={cn(
                "flex-1 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer",
                mode === "signup"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Create Account
            </button>
          </div>

          {/* EMAIL / PASSWORD FORM */}
          <form onSubmit={handleEmailAuth} className="mt-5 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Rohan Kapoor"
                    className="pl-9"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-9"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading
                ? "Please wait..."
                : mode === "signin"
                  ? "Sign In"
                  : "Create Buyer Account"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
