import React from "react";

export default function ListingsLoading() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
      <div className="h-14 w-full animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}
