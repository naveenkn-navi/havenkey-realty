"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Edit,
  ExternalLink,
  PlusCircle,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteAdminProperty,
  fetchAllAdminProperties,
  updatePropertyQuickFields,
} from "@/lib/data/admin";
import { formatBHK, formatINR } from "@/lib/format";
import type { Property, PropertyStatus } from "@/lib/types/domain";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminListingsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const rows = await fetchAllAdminProperties();
      if (!cancelled) {
        setProperties(rows);
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return properties;
    const q = search.toLowerCase();
    return properties.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q)
    );
  }, [properties, search]);

  const handleStatusChange = async (id: string, status: PropertyStatus) => {
    const res = await updatePropertyQuickFields(id, { status });
    if (!res.ok) {
      toast.error(res.error ?? "Failed to update status");
      return;
    }
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
    toast.success(`Status updated to ${status}`);
  };

  const handleToggleFeatured = async (prop: Property) => {
    const next = !prop.isFeatured;
    const res = await updatePropertyQuickFields(prop.id, { is_featured: next });
    if (!res.ok) {
      toast.error(res.error ?? "Failed to update featured flag");
      return;
    }
    setProperties((prev) =>
      prev.map((p) => (p.id === prop.id ? { ...p, isFeatured: next } : p))
    );
    toast.success(
      next ? "Marked as Featured on Home" : "Removed from Featured"
    );
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteAdminProperty(deleteTarget.id);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to delete residence");
      return;
    }
    setProperties((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    toast.success(`Deleted "${deleteTarget.title}"`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Inventory CRM
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
            Listings Manager
          </h1>
        </div>
        <Link href="/admin/listings/new">
          <Button variant="accent" className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Add Residence
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by title, city, or locality..."
          className="pl-9 bg-white"
        />
      </div>

      {/* MOBILE CARD LIST (< md) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
            Loading inventory...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No matching residences found.
          </div>
        ) : (
          filtered.map((prop) => {
            const cover =
              prop.images.find((i) => i.isPrimary)?.url ?? prop.images[0]?.url;

            return (
              <div
                key={prop.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {cover && (
                      <Image
                        src={cover}
                        alt={prop.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-bold text-[#0F172A]">
                      {prop.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {prop.neighborhood}, {prop.city}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatINR(prop.price, prop.listingType)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(prop)}
                    aria-label="Toggle featured"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-4 w-4",
                        prop.isFeatured
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      )}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <select
                    value={prop.status}
                    onChange={(e) =>
                      handleStatusChange(
                        prop.id,
                        e.target.value as PropertyStatus
                      )
                    }
                    aria-label="Listing status"
                    className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700"
                  >
                    <option value="active">Available</option>
                    <option value="pending">Under Offer</option>
                    <option value="sold">Sold</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/properties/${prop.slug}`}
                      target="_blank"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                      title="View live page"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/admin/listings/${prop.id}/edit`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#2563EB] hover:bg-blue-50"
                      title="Edit residence"
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(prop)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete residence"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP & TABLET TABLE (md+) */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Residence</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="hidden lg:table-cell px-4 py-3.5">Specs</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Featured</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Loading inventory...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No matching residences found.
                  </td>
                </tr>
              ) : (
                filtered.map((prop) => {
                  const cover =
                    prop.images.find((i) => i.isPrimary)?.url ??
                    prop.images[0]?.url;

                  return (
                    <tr key={prop.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            {cover && (
                              <Image
                                src={cover}
                                alt={prop.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-bold text-[#0F172A]">
                              {prop.title}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {prop.neighborhood}, {prop.city}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatINR(prop.price, prop.listingType)}
                      </td>

                      <td className="hidden lg:table-cell px-4 py-3.5 text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                        {formatBHK(prop.bedrooms, prop.propertyType)} •{" "}
                        {prop.sqft.toLocaleString("en-IN")} Sq. Ft.
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={prop.status}
                          onChange={(e) =>
                            handleStatusChange(
                              prop.id,
                              e.target.value as PropertyStatus
                            )
                          }
                          aria-label="Listing status"
                          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700"
                        >
                          <option value="active">Available</option>
                          <option value="pending">Under Offer</option>
                          <option value="sold">Sold</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(prop)}
                          aria-label="Toggle featured"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              prop.isFeatured
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            )}
                          />
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/properties/${prop.slug}`}
                            target="_blank"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                            title="View live page"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/admin/listings/${prop.id}/edit`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-[#2563EB]"
                            title="Edit residence"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prop)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Delete residence"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Delete Residence?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently delete{" "}
              <strong>{deleteTarget.title}</strong>? This action cannot be
              undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                Delete Permanently
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
