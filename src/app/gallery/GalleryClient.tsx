"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { galleryData } from "@/lib/data/dummy";
import { TextScatter } from "@/components/ui/text-scatter";
import { SlideUpText } from "@/components/ui/slide-up-text";

const PAGE_SIZE = 10;

const MorphGallery = dynamic(
  () =>
    import("@/components/ui/morph-gallery").then((mod) => mod.MorphGallery),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[4/3] w-full animate-pulse rounded-[var(--radius)] bg-muted/60"
          />
        ))}
      </div>
    ),
  }
);

const archiveItems = galleryData.map((item, idx) => ({
  id: `${item.title}-${idx}`,
  src: item.image,
  title: item.title,
  camera: item.camera,
  location: item.location,
  type: item.type,
}));

export function GalleryClient() {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const visibleItems = React.useMemo(
    () => archiveItems.slice(0, visibleCount),
    [visibleCount]
  );
  const remaining = archiveItems.length - visibleCount;

  const handleLoadMore = React.useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, archiveItems.length));
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      {/* Archive / Galeri Editorial Header + WebGL 2 MorphGallery */}
      <section className="container mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="mb-10 flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              <SlideUpText inView once={false} split="lines" stagger={0.03}>
                Archive
              </SlideUpText>
            </p>
            <TextScatter
              as="h1"
              text="Galeri"
              className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-foreground"
            />
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.08}>
              Kumpulan dokumentasi visual dan eksplorasi cahaya — klik foto untuk membuka tampilan penuh dengan navigasi Prev / Next.
            </SlideUpText>
          </p>
        </div>

        <MorphGallery
          items={visibleItems}
          tint="#000000"
          hasMore={remaining > 0}
          onLoadMore={handleLoadMore}
        />

        {remaining > 0 && (
          <div className="mt-10 flex flex-col items-center gap-2">
            <p className="font-mono text-xs text-muted-foreground">
              Menampilkan {visibleItems.length} dari {archiveItems.length} foto
            </p>
            <button
              type="button"
              onClick={handleLoadMore}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border bg-card px-6 py-2.5 text-sm font-medium text-foreground shadow-theme transition-[colors,transform] hover:bg-accent hover:text-accent-foreground active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              Lanjutkan
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
