"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function About() {
  const shouldReduceMotion = useReducedMotion();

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

  const profileRows = [
    { label: "Pendidikan", value: "SMK Marhas Margahayu" },
    { label: "Lokasi", value: "Bandung, Indonesia" },
    { label: "Organisasi", value: "Pramuka — Hartaka (Bendahara)" },
    { label: "Fokus Kreatif", value: "Sinematik & Storytelling" },
    { label: "Pencapaian", value: "Juara 4 — Lomba Kreasi Foto Pramuka" },
  ];

  return (
    <section
      id="about"
      className="container mx-auto px-4 max-w-6xl scroll-mt-24"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          Tentang Saya
        </h2>
        <span className="text-xs font-medium text-muted-foreground">
          Open to collaborate
        </span>
      </div>

      <div className="border-t border-border pt-8 grid md:grid-cols-12 gap-10 md:gap-12 items-start">
        {/* Kolom Kiri: Bio & Data Ringkas (Editorial, tanpa card berat) */}
        <div className="md:col-span-5">
          <p className="text-foreground/80 text-base leading-relaxed mb-8">
            Saya Alif Ikhwan Aulad Alhafidz, seorang Developer yang berfokus membangun antarmuka web modern serta praktisi visual di bidang fotografi dan videografi sinematik.
          </p>

          <dl className="divide-y divide-slate-200 border-t border-b border-border text-sm">
            {profileRows.map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3"
              >
                <dt className="text-muted-foreground font-medium">{row.label}</dt>
                <dd className="text-foreground font-medium text-right break-words">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Kolom Kanan: Keahlian & Tools (Editorial Grid) */}
        <div className="md:col-span-7 flex flex-col justify-between h-full">
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-8">
            {skillCategories.map((cat) => (
              <div key={cat.title} className="border-t border-border pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  {cat.title}
                </h3>
                <p className="text-sm text-foreground leading-relaxed">
                  {cat.skills.join(" · ")}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Terbuka untuk kolaborasi web development dan dokumentasi visual.
            </p>
            <motion.a
              href="#contact"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-muted-foreground transition-colors shrink-0"
            >
              <span>Hubungi Saya</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
}
