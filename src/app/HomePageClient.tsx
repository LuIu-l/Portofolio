"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { blogData, temanData, galleryData } from "@/lib/data/dummy";
import Hero from "@/components/sections/Hero";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { TextReveal } from "@/components/ui/TextReveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { motion } from "framer-motion";
import { staggerItem } from "@/lib/animations";
import { useState } from "react";
import { GithubProject } from "@/lib/github";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { LightweightParallax } from "@/components/ui/LightweightParallax";
import { StarTicker } from "@/components/ui/StarTicker";

// Section dynamic imports dengan fallback shimmer skeleton yang ringan
const About = dynamic(() => import("@/components/sections/About"), {
  loading: () => <div className="container mx-auto px-4 max-w-6xl h-96 animate-pulse bg-slate-100/50 rounded-3xl" />,
});

const Contact = dynamic(() => import("@/components/sections/Contact"), {
  loading: () => <div className="container mx-auto px-4 max-w-4xl h-96 animate-pulse bg-slate-100/50 rounded-2xl" />,
});

const VelocityGallery = dynamic(() => import("@/components/ui/VelocityGallery").then(mod => mod.VelocityGallery), {
  ssr: false,
  loading: () => (
    <div className="container mx-auto px-4 max-w-6xl py-8">
      <div className="h-48 w-full rounded-2xl bg-slate-100 animate-shimmer border border-slate-200/80 flex items-center justify-center text-slate-400 text-xs font-medium">
        Memuat Galeri...
      </div>
    </div>
  )
});

// Prepare images for VelocityGallery (module-level, computed once)
const galleryImages = galleryData.map((item) => ({
  src: item.image,
  alt: item.title,
}));

export default function HomePageClient({ projects }: { projects: GithubProject[] }) {
  const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string } | null>(null);
  return (
    <div className="flex flex-col gap-24 pb-24">
      <Hero />

      {/* 2. About Section */}
      <About />

      {/* 3. Proyek Section */}
      <FadeInSection id="proyek" className="container mx-auto px-4 max-w-6xl scroll-mt-24" stagger>
        <motion.div variants={staggerItem} className="flex justify-between items-end mb-8">
          <TextReveal
            text="Proyek Pilihan"
            as="h2"
            className="text-3xl font-bold text-slate-900"
          />
          <Link href="/proyek" className="link-underline text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-sm text-sm font-semibold">Lihat Semua &rarr;</Link>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {projects.slice(0, 3).map((proyek) => (
            <motion.div key={proyek.name} variants={staggerItem}>
              <TiltCard className="h-full">
                <SpotlightCard showViewfinder className="flex flex-col h-full">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{proyek.language || "GitHub Repo"}</span>
                    {proyek.fork && (
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-semibold rounded-full uppercase tracking-wider">
                        Fork
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 truncate">{proyek.name}</h3>
                  <p className="text-slate-600 text-sm mb-5 flex-grow line-clamp-3 leading-relaxed">{proyek.description}</p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                    <div className="flex gap-1.5 items-center text-slate-500 text-xs font-medium">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      <StarTicker value={proyek.stargazers_count} />
                    </div>
                    <Link href={`/proyek/${proyek.name}`} className="inline-flex items-center text-xs font-semibold text-slate-900 hover:text-slate-600 focus:outline-none rounded transition-colors group-hover:translate-x-1 duration-200">
                      Detail Proyek &rarr;
                    </Link>
                  </div>
                </SpotlightCard>
              </TiltCard>
            </motion.div>
          ))}
          {projects.length === 0 && (
            <div className="col-span-3 text-center py-12 border border-dashed border-slate-200 rounded-xl">
              <p className="text-slate-600 mb-4">Data proyek sedang tidak dapat dimuat.</p>
              <a href="https://github.com/LuIu-l" target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium">
                Kunjungi GitHub Saya
              </a>
            </div>
          )}
        </div>
      </FadeInSection>

      {/* 4. Blog Section */}
      <FadeInSection id="blog" className="container mx-auto px-4 max-w-6xl scroll-mt-24" stagger>
        <motion.div variants={staggerItem} className="flex justify-between items-end mb-8">
          <TextReveal
            text="Tulisan Terbaru"
            as="h2"
            className="text-3xl font-bold text-slate-900"
          />
          <Link href="/blog" className="link-underline text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-sm text-sm font-semibold">Baca Blog &rarr;</Link>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {blogData.slice(0, 3).map((post) => (
            <motion.div key={post.slug} variants={staggerItem}>
              <SpotlightCard showViewfinder className="h-full flex flex-col">
                <div className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wider">{post.date}</div>
                <h3 className="text-base font-bold text-slate-900 mb-3 leading-snug">{post.title}</h3>
                <p className="text-slate-600 text-sm mb-5 flex-grow line-clamp-3 leading-relaxed">{post.excerpt}</p>
                <Link href={`/blog/${post.slug}`} className="inline-flex items-center text-xs font-semibold text-slate-900 hover:text-slate-600 transition-colors mt-auto group-hover:translate-x-1 duration-200">
                  Baca selengkapnya &rarr;
                </Link>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </FadeInSection>

      {/* 5. Teman Section */}
      <FadeInSection id="teman" className="container mx-auto px-4 max-w-6xl scroll-mt-24" stagger>
        <motion.div variants={staggerItem} className="text-center mb-12">
          <TextReveal
            text="Friend Links"
            as="h2"
            className="text-3xl font-bold text-slate-900 justify-center"
          />
          <p className="text-slate-600 mt-2 text-sm">Teman dan kolega kreatif saya.</p>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {temanData.map((teman, i) => (
            <motion.a key={i} variants={staggerItem} href={teman.link} className="ambient-friend-card border border-slate-200 p-4 rounded-xl flex items-center gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-100 flex-shrink-0 shadow-xs">
                <Image src={teman.avatar} alt={teman.name} fill sizes="48px" className="object-cover" />
              </div>
              <div>
                <h4 className="text-slate-900 font-medium text-sm">{teman.name}</h4>
                <span className="text-slate-600 text-xs">{teman.role}</span>
              </div>
            </motion.a>
          ))}
        </div>
      </FadeInSection>

      {/* 6. Gallery Section */}
      <FadeInSection id="gallery" className="scroll-mt-24 relative overflow-hidden" stagger>
        {/* Parallax decorative bg */}
        <LightweightParallax className="bg-gradient-to-tl from-slate-100/50 to-transparent rounded-3xl" />

        <motion.div variants={staggerItem} className="container mx-auto px-4 max-w-6xl flex justify-between items-end mb-8">
          <TextReveal
            text="Galeri Visual"
            as="h2"
            className="text-3xl font-bold text-slate-900"
          />
          <Link href="/gallery" className="link-underline text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-sm text-sm font-semibold">Lihat Galeri &rarr;</Link>
        </motion.div>

        {/* Mobile: static grid (6 foto) dengan modal lightbox & cinematic hover overlay */}
        <motion.div variants={staggerItem} className="md:hidden container mx-auto px-4 max-w-6xl pb-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {galleryImages.slice(0, 6).map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedImage(img)}
                className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 shadow-xs border border-slate-200/60"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-2.5 flex flex-col justify-end">
                  <span className="text-[10px] text-white font-medium truncate">📷 35mm f/1.8 · ISO 100</span>
                  <span className="text-[9px] text-slate-300">Bandung</span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Desktop: VelocityGallery full-bleed */}
        <motion.div variants={staggerItem} className="hidden md:block pb-8">
          <VelocityGallery images={galleryImages} />
        </motion.div>
      </FadeInSection>

      {/* 7. Contact Section */}
      <Contact />

      {/* Image Lightbox Modal */}
      <ImageLightbox
        isOpen={Boolean(selectedImage)}
        onClose={() => setSelectedImage(null)}
        image={selectedImage}
      />
    </div>
  );
}
