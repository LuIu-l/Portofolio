"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { TextReveal } from "@/components/ui/TextReveal";
import { galleryData } from "@/lib/data/dummy";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { staggerItem } from "@/lib/animations";
import { motion } from "framer-motion";
import { MotionLayerScroller } from "@/components/ui/MotionLayerScroller";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

const TiltFlow = dynamic(() => import("@/components/ui/TiltFlow").then(mod => mod.TiltFlow), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-4 w-full">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse bg-slate-100 rounded-xl aspect-[4/3] w-full" />
      ))}
    </div>
  ),
});

export default function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string } | null>(null);
  const [activeType, setActiveType] = useState<"Semua" | "Foto" | "Video">("Semua");

  const images = galleryData.map((item) => ({
    src: item.image,
    alt: item.title,
  }));

  const filteredImages = galleryData
    .filter((item) => activeType === "Semua" || item.type === activeType)
    .map((item) => ({
      src: item.image,
      alt: item.title,
    }));

  return (
    <div className="min-h-screen bg-white">
      {/* ── Header ── */}
      <div className="container mx-auto px-4 max-w-7xl pt-32 pb-12">
        <TextReveal
          text="Gallery"
          as="h1"
          className="text-4xl md:text-5xl font-bold text-slate-900 text-center mb-4"
        />
        <p className="text-slate-600 text-center max-w-2xl mx-auto capitalize">
          karya hasil hobi gabut bermodal handphone
        </p>
      </div>

      {/* ── MotionLayerScroller (parallax depth preview) ── */}
      <MotionLayerScroller images={images} onImageClick={(img) => setSelectedImage(img)} />

      {/* ── TiltFlow Section (Semua Karya) ── */}
      <section className="container mx-auto px-4 max-w-7xl pb-32">
        <div className="flex justify-center gap-2 mb-8" role="group" aria-label="Filter tipe karya">
          {(["Semua", "Foto", "Video"] as const).map((type) => (
            <motion.button
              key={type}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveType(type)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeType === type
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
              }`}
            >
              {type}
            </motion.button>
          ))}
        </div>

        <FadeInSection stagger>
          <motion.div variants={staggerItem}>
            {filteredImages.length > 0 ? (
              <TiltFlow images={filteredImages} />
            ) : (
              <div className="text-center py-16 border border-dashed border-slate-200 rounded-2xl">
                <p className="text-slate-500 text-sm">Belum ada karya {activeType.toLowerCase()} yang diunggah.</p>
              </div>
            )}
          </motion.div>
        </FadeInSection>
      </section>

      <ImageLightbox
        isOpen={Boolean(selectedImage)}
        onClose={() => setSelectedImage(null)}
        image={selectedImage}
      />
    </div>
  );
}
