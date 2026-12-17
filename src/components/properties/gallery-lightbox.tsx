"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Grid3X3, X } from "lucide-react";
import type { PropertyImage } from "@/lib/types/domain";
import { cn } from "@/lib/utils";

interface GalleryLightboxProps {
  images: PropertyImage[];
  title: string;
}

export function GalleryLightbox({ images, title }: GalleryLightboxProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const safeImages = images.length > 0 ? images : [];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  }, [safeImages.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  }, [safeImages.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
    setTouchStartX(null);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  if (safeImages.length === 0) return null;

  const openAt = (index: number) => {
    setActiveIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      {/* MOBILE / TABLET CAROUSEL */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative md:hidden overflow-hidden rounded-2xl bg-slate-100 aspect-[16/10]"
      >
        <Image
          src={safeImages[activeIndex].url}
          alt={safeImages[activeIndex].caption || title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          onClick={() => setLightboxOpen(true)}
        />
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-3 right-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm tabular-nums"
        >
          {activeIndex + 1} / {safeImages.length}
        </button>
      </div>

      {/* DESKTOP 5-PHOTO BENTO GALLERY */}
      <div className="relative hidden md:grid grid-cols-4 grid-rows-2 gap-2.5 h-[440px] lg:h-[490px] overflow-hidden rounded-2xl">
        {/* Hero Image */}
        <button
          type="button"
          onClick={() => openAt(0)}
          className="group relative col-span-2 row-span-2 overflow-hidden bg-slate-100 cursor-pointer"
        >
          <Image
            src={safeImages[0].url}
            alt={safeImages[0].caption || title}
            fill
            priority
            sizes="50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/10 transition-colors" />
        </button>

        {/* Up to 4 Secondary Tiles */}
        {safeImages.slice(1, 5).map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => openAt(idx + 1)}
            className="group relative overflow-hidden bg-slate-100 cursor-pointer"
          >
            <Image
              src={img.url}
              alt={img.caption || title}
              fill
              sizes="25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/10 transition-colors" />
          </button>
        ))}

        {/* View All Photos Button */}
        <button
          type="button"
          onClick={() => openAt(0)}
          className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-4 py-2 text-xs font-bold text-[#0F172A] shadow-lg backdrop-blur-sm hover:bg-white cursor-pointer"
        >
          <Grid3X3 className="h-4 w-4 text-[#2563EB]" />
          View all {safeImages.length} photos
        </button>
      </div>

      {/* FULL-SCREEN LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white">
          <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 border-b border-white/10">
            <div className="text-sm font-medium text-slate-200 truncate pr-4">
              <span className="font-bold text-white tabular-nums mr-2">
                {activeIndex + 1} / {safeImages.length}
              </span>
              {safeImages[activeIndex].caption || title}
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close gallery"
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8">
            <div className="relative h-full w-full max-w-5xl max-h-[72vh]">
              <Image
                src={safeImages[activeIndex].url}
                alt={safeImages[activeIndex].caption || title}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto px-4 py-3 border-t border-white/10">
            {safeImages.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer",
                  idx === activeIndex
                    ? "border-[#60A5FA] opacity-100"
                    : "border-transparent opacity-50 hover:opacity-80"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.caption}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
