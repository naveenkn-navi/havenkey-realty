"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";

interface FavoritesContextValue {
  favoriteIds: string[];
  isFavorite: (idOrSlug: string) => boolean;
  toggleFavorite: (idOrSlug: string, title?: string, slug?: string) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "havenkey_favorites_v1";
const EMPTY_IDS: string[] = [];
let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_IDS;

function subscribe(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("havenkey-favorites-change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("havenkey-favorites-change", callback);
  };
}

function getSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_IDS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_IDS;
    return cachedParsed;
  } catch {
    return EMPTY_IDS;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const localFavoriteIds = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const [dbFavoriteIds, setDbFavoriteIds] = useState<string[] | null>(null);
  const loadedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!userId) {
      loadedUserIdRef.current = null;
      return;
    }

    if (loadedUserIdRef.current === userId) return;
    loadedUserIdRef.current = userId;

    let cancelled = false;
    const loadFromDb = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("favorites")
        .select("property_id, properties(slug)")
        .eq("user_id", userId);

      if (!cancelled && !error && data) {
        const ids = data.flatMap((row: Record<string, unknown>) => {
          const prop = row.properties as Record<string, unknown> | null;
          return [
            String(row.property_id),
            ...(prop?.slug ? [String(prop.slug)] : []),
          ];
        });
        setDbFavoriteIds(ids);
      }
    };

    void loadFromDb();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const activeIds =
    userId && dbFavoriteIds !== null ? dbFavoriteIds : localFavoriteIds;

  const toggleFavorite = useCallback(
    (idOrSlug: string, title?: string, slug?: string) => {
      if (userId) {
        const supabase = createClient();
        const prevIds = dbFavoriteIds ?? [];
        const isSaved =
          prevIds.includes(idOrSlug) ||
          (slug ? prevIds.includes(slug) : false);

        // Optimistic UI update (0ms feedback)
        if (isSaved) {
          setDbFavoriteIds(
            prevIds.filter(
              (item) => item !== idOrSlug && item !== slug
            )
          );
          toast.success(
            `Removed ${title ? `"${title}"` : "property"} from saved homes`
          );
        } else {
          setDbFavoriteIds([
            ...prevIds,
            idOrSlug,
            ...(slug && slug !== idOrSlug ? [slug] : []),
          ]);
          toast.success(
            `Saved ${title ? `"${title}"` : "property"} to your account`
          );
        }

        void (async () => {
          let resolvedId = idOrSlug;
          if (!UUID_REGEX.test(resolvedId) && slug) {
            const { data: propRow } = await supabase
              .from("properties")
              .select("id")
              .eq("slug", slug)
              .maybeSingle();
            if (propRow?.id) resolvedId = propRow.id;
          }

          if (!UUID_REGEX.test(resolvedId)) {
            setDbFavoriteIds(prevIds);
            toast.error("Unable to sync favorite with database.");
            return;
          }

          if (isSaved) {
            const { error } = await supabase
              .from("favorites")
              .delete()
              .eq("user_id", userId)
              .eq("property_id", resolvedId);

            if (error) {
              setDbFavoriteIds(prevIds);
              toast.error("Failed to remove favorite");
            }
          } else {
            const { error } = await supabase.from("favorites").insert({
              user_id: userId,
              property_id: resolvedId,
            });
            if (error) {
              setDbFavoriteIds(prevIds);
              toast.error("Failed to save favorite");
            }
          }
        })();
        return;
      }

      // Guest localStorage fallback
      const current = getSnapshot();
      const exists = current.includes(idOrSlug);
      const next = exists
        ? current.filter((item) => item !== idOrSlug)
        : [...current, idOrSlug];

      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(STORAGE_KEY, serialized);
        cachedRaw = serialized;
        cachedParsed = next;
        window.dispatchEvent(new Event("havenkey-favorites-change"));
      } catch {
        // Ignore storage errors
      }

      toast.success(
        exists
          ? `Removed ${title ? `"${title}"` : "property"} from saved homes`
          : `Saved ${title ? `"${title}"` : "property"} to your shortlist`
      );
    },
    [userId, dbFavoriteIds]
  );

  const isFavorite = useCallback(
    (idOrSlug: string) => activeIds.includes(idOrSlug),
    [activeIds]
  );

  const uniqueCountIds =
    userId && dbFavoriteIds !== null
      ? dbFavoriteIds.filter((id) => UUID_REGEX.test(id))
      : localFavoriteIds;

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds: uniqueCountIds,
        isFavorite,
        toggleFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }
  return ctx;
}
