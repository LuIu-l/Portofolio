"use client";

import { FadeInSection } from "@/components/ui/FadeInSection";
import { TextReveal } from "@/components/ui/TextReveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { GlowingCard } from "@/components/ui/GlowingCard";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { staggerItem } from "@/lib/animations";
import { useRef } from "react";

function ParallaxBg({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ["0%", "0%"] : ["-15%", "15%"]
  );
  return (
    <div ref={ref} className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
      <motion.div className={className} style={{ y }} />
    </div>
  );
}

export default function About() {
  const skillCategories = [
    {
      title: "Frontend & UI",
      skills: ["React", "Next.js", "Vue.js", "Tailwind CSS"],
    },
    {
      title: "Backend & Language",
      skills: ["Laravel", "Python"],
    },
    {
      title: "Tools & Environment",
      skills: ["Git", "Laragon"],
    },
    {
      title: "Creative & Media",
      skills: ["Adobe Lightroom", "Videografi", "Fotografi"],
    },
  ];

  return (
    <FadeInSection
      id="about"
      className="container mx-auto px-4 max-w-6xl scroll-mt-24 relative"
      stagger
    >
      <ParallaxBg className="absolute inset-0 bg-gradient-to-br from-slate-100/60 to-transparent rounded-3xl" />

      <div className="text-center mb-12">
        <TextReveal
          text="Tentang Saya"
          as="h2"
          className="text-3xl font-bold text-slate-900 justify-center inline-flex relative after:content-[''] after:absolute after:-bottom-2 after:left-1/4 after:right-1/4 after:h-[2px] after:bg-slate-900 after:rounded-full"
        />
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-start">
        {/* Kolom Kiri: Profil & Latar Belakang */}
        <motion.div variants={staggerItem} className="md:col-span-5">
          <TiltCard className="h-full">
            <GlowingCard glowColor="primary" className="h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Profil Singkat</h3>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Open to collaborate
                  </span>
                </div>

                <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-6">
                  Saya Alif Ikhwan Aulad Alhafidz, seorang Developer yang berfokus membangun antarmuka web modern serta praktisi visual di bidang fotografi dan videografi sinematik.
                </p>

                <div className="space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Pendidikan</span>
                    <span className="text-slate-800 text-right font-medium">SMK Marhas Margahayu</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Lokasi</span>
                    <span className="text-slate-800 font-medium">Bandung, Indonesia</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Organisasi</span>
                    <span className="text-slate-800 font-medium">Pramuka — Hartaka (Bendahara)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 font-medium">Fokus Kreatif</span>
                    <span className="text-slate-800 font-medium">Sinematik &amp; Storytelling</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-3">Pencapaian</h4>
                <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-800">Juara 4 — Lomba Kreasi Foto Pramuka</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Kompetisi karya visual fotografi</p>
                </div>
              </div>
            </GlowingCard>
          </TiltCard>
        </motion.div>

        {/* Kolom Kanan: Keahlian & Tools Terorganisir */}
        <motion.div variants={staggerItem} className="md:col-span-7">
          <TiltCard className="h-full">
            <GlowingCard glowColor="secondary" className="h-full">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Keahlian &amp; Tools</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Teknologi, bahasa pemrograman, dan alat produksi yang saya gunakan dalam pengerjaan proyek.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {skillCategories.map((cat) => (
                  <div
                    key={cat.title}
                    className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 hover:border-slate-200 transition-colors"
                  >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      {cat.title}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white rounded-md border border-slate-200/80 shadow-xs transition-transform duration-150 hover:-translate-y-0.5"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-xl bg-slate-900 text-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-200">Tertarik berkolaborasi atau mendiskusikan proyek?</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Terbuka untuk pekerjaan web development dan kebutuhan visual.</p>
                </div>
                <a
                  href="#contact"
                  className="inline-flex items-center text-xs font-medium px-3.5 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
                >
                  Hubungi Saya
                </a>
              </div>
            </GlowingCard>
          </TiltCard>
        </motion.div>
      </div>
    </FadeInSection>
  );
}
