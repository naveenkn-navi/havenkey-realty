import React from "react";

export default function PropertyDetailsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="h-6 w-64 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-[420px] w-full animate-pulse rounded-2xl bg-slate-200" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-72 animate-pulse rounded-2xl bg-white border border-slate-200 lg:col-span-8" />
        <div className="h-96 animate-pulse rounded-2xl bg-white border border-slate-200 lg:col-span-4" />
      </div>
    </div>
  );
}
