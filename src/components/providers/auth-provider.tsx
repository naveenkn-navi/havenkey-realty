"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "user" | "admin";
  title: string | null;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(() => getSupabaseConfig().isConfigured);
  const loadedProfileUserIdRef = useRef<string | null>(null);

  const hydrateForUser = useCallback(
    async (currentUser: User | null, force = false) => {
      setUser(currentUser);

      if (!currentUser) {
        loadedProfileUserIdRef.current = null;
        setProfile(null);
        setLoading(false);
        return;
      }

      if (!force && loadedProfileUserIdRef.current === currentUser.id) {
        setLoading(false);
        return;
      }

      loadedProfileUserIdRef.current = currentUser.id;
      const supabase = createClient();
      const { data: prof } = await supabase
        .from("profiles")
        .select("id, email, full_name, phone, role, title")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (prof) {
        setProfile({
          id: prof.id,
          email: prof.email,
          fullName: prof.full_name,
          phone: prof.phone,
          role: prof.role === "admin" ? "admin" : "user",
          title: prof.title,
        });
      } else {
        setProfile({
          id: currentUser.id,
          email: currentUser.email ?? "",
          fullName:
            (currentUser.user_metadata?.full_name as string | undefined) ??
            currentUser.email?.split("@")[0] ??
            "Buyer",
          phone: null,
          role: "user",
          title: null,
        });
      }

      setLoading(false);
    },
    []
  );

  const refreshAuth = useCallback(async () => {
    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    await hydrateForUser(currentUser ?? null, true);
  }, [hydrateForUser]);

  useEffect(() => {
    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) return;

    const supabase = createClient();
    let mounted = true;

    // onAuthStateChange emits INITIAL_SESSION immediately on mount with zero extra auth/v1/user call
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      void hydrateForUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateForUser]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    loadedProfileUserIdRef.current = null;
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        refreshAuth,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
