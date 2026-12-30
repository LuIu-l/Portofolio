"use client";

import * as React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { blogData, temanData } from "@/lib/data/dummy";
import { GithubProject } from "@/lib/github";
import { ProjectShowcase } from "@/components/ui/project-showcase";
import { ProfileScrollStage } from "@/components/ui/profile-scroll-stage";
import { TextScatter } from "@/components/ui/text-scatter";
import { SlideUpText } from "@/components/ui/slide-up-text";

const PhotoPocketHero = dynamic(
  () =>
    import("@/components/ui/photo-pocket-hero").then(
      (mod) => mod.PhotoPocketHero
    ),
  {
    ssr: false,
    loading: () => (
      <section
        aria-hidden="true"
        className="w-full min-h-[85svh] border-b border-border bg-background"
      />
    ),
  }
);

const Contact = dynamic(() => import("@/components/sections/Contact"), {
  loading: () => (
    <div className="container mx-auto max-w-4xl px-4 h-80 animate-pulse rounded-[var(--radius)] bg-muted/50" />
  ),
});

const skills = [
  "Programmer",
  "UI/UX Design",
  "Networking & Infrastructure",
  "AI & LLM",
  "LLM Abliteration",
  "Photography & Composition",
  "Videography & Editing",
];

export default function HomePageClient({
  projects,
}: {
  projects: GithubProject[];
}) {
  const aboutSectionRef = React.useRef<HTMLElement>(null);

  return (
    <div className="flex flex-col gap-12 sm:gap-20 md:gap-28 pb-12 sm:pb-24 overflow-x-clip">
      {/* 1. Photo Pocket Hero */}
      <PhotoPocketHero />

      {/* 2. Tentang Saya (Sticky 3-Stage Portrait) */}
      <section
        id="about"
        ref={aboutSectionRef}
        className="container mx-auto max-w-6xl px-4 scroll-mt-24 min-h-0 md:min-h-[250svh]"
      >
        <div className="md:sticky md:top-24 grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] items-center gap-6 md:gap-8 lg:gap-16">
          {/* Mobile-only Compact Header (placed above Portrait) */}
          <div className="md:hidden space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              01 / Tentang Saya
            </p>
            <TextScatter
              as="h2"
              text="Alif Ikhwan Aulad Alhafidz"
              className="font-sans font-bold text-3xl leading-[1.08] tracking-tight text-foreground"
            />
            <p className="text-sm leading-relaxed text-muted-foreground">
              Developer dan fotografer dari Bandung. Saya membangun antarmuka web yang bersih, cepat, dan terstruktur dengan perhatian visual layaknya menyusun sebuah frame foto.
            </p>
          </div>

          {/* Mobile: Interactive Portrait (max-w-320) / Desktop: Right Column */}
          <div className="relative mx-auto w-full max-w-[320px] px-2 sm:px-0 md:order-2 md:mx-0 md:ml-auto md:max-w-[420px] md:mr-4">
            <ProfileScrollStage targetRef={aboutSectionRef} />
          </div>

          {/* Left Column (Desktop) / Compact Biodata Grid (Mobile) */}
          <div className="relative z-20 bg-background py-2 space-y-6 md:order-1 md:py-0 md:space-y-5">
            {/* Block 01: Profil & Pendidikan */}
            <div className="space-y-4">
              {/* Desktop-only Header */}
              <div className="hidden md:block">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-1.5">
                  <SlideUpText inView once={false} split="words" stagger={0.03} delay={0}>
                    01 / Tentang Saya
                  </SlideUpText>
                </p>
                <TextScatter
                  as="h2"
                  text="Alif Ikhwan Aulad Alhafidz"
                  className="font-sans font-bold text-4xl sm:text-5xl leading-[1.08] tracking-tight text-foreground"
                />
                <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                  <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.08}>
                    Developer dan fotografer dari Bandung. Saya membangun antarmuka web yang bersih, cepat, dan terstruktur dengan perhatian visual layaknya menyusun sebuah frame foto.
                  </SlideUpText>
                </p>
              </div>

              {/* Mobile: Compact 2x2 Grid */}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-border py-3.5 text-sm md:hidden">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Pendidikan
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    SMK Marhas Margahayu
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Lokasi
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    Bandung, Indonesia
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Organisasi
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    Pramuka (Hartaka)
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Pencapaian
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    Juara 4 Kreasi Foto
                  </dd>
                </div>
              </dl>

              {/* Desktop: Original 2-Row Editorial List */}
              <dl className="hidden md:block divide-y divide-border border-y border-border text-sm">
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    <SlideUpText inView once={false} split="lines" stagger={0.03} delay={0.14}>
                      Pendidikan
                    </SlideUpText>
                  </dt>
                  <dd className="sm:col-span-2 text-foreground">
                    <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.18}>
                      SMK Marhas Margahayu
                    </SlideUpText>
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    <SlideUpText inView once={false} split="lines" stagger={0.03} delay={0.22}>
                      Lokasi
                    </SlideUpText>
                  </dt>
                  <dd className="sm:col-span-2 text-foreground">
                    <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.26}>
                      Bandung, Indonesia
                    </SlideUpText>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Block 02: Fokus & Keahlian */}
            <div className="space-y-3 pt-1">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-1">
                  <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.04}>
                    02 / Keahlian
                  </SlideUpText>
                </p>
                <TextScatter
                  as="h3"
                  text="Keahlian & Tools"
                  className="font-sans font-bold text-xl sm:text-2xl tracking-tight text-foreground"
                />
                <p className="mt-2 hidden md:block max-w-xl text-sm leading-relaxed text-muted-foreground">
                  <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.12}>
                    Eksplorasi lintas disiplin dari pengembangan perangkat lunak, antarmuka, infrastruktur jaringan, hingga riset model AI.
                  </SlideUpText>
                </p>
              </div>
              <ul className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <li
                    key={skill}
                    className={`rounded-full border border-border bg-card px-3 py-1 text-xs md:px-3.5 md:py-1.5 md:text-sm font-medium text-foreground ${
                      index >= 5 ? "hidden md:inline-flex" : ""
                    }`}
                  >
                    <SlideUpText
                      inView
                      once={false}
                      split="lines"
                      stagger={0.03}
                      delay={0.16 + index * 0.03}
                    >
                      {skill}
                    </SlideUpText>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Project Saya */}
      <section
        id="proyek"
        className="container mx-auto max-w-6xl px-4 scroll-mt-24"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <TextScatter
            as="h2"
            text="Project Saya"
            className="font-sans font-bold text-2xl sm:text-3xl tracking-tight text-foreground"
          />
          <Link
            href="/proyek"
            className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            Lihat semua proyek
          </Link>
        </div>
        <ProjectShowcase projects={projects} />
      </section>

      {/* 4. Blog (Tulisan Terbaru — Layout Editorial Lebar) */}
      <section
        id="blog"
        className="container mx-auto max-w-6xl px-4 scroll-mt-24"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <TextScatter
            as="h2"
            text="Tulisan Terbaru"
            className="font-sans font-bold text-2xl sm:text-3xl tracking-tight text-foreground"
          />
          <Link
            href="/blog"
            className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            Baca semua tulisan
          </Link>
        </div>
        <div className="divide-y divide-border border-y border-border">
          {blogData.slice(0, 3).map((post, index) => {
            const baseDelay = index * 0.06;
            return (
              <article key={post.slug} className="py-6">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group grid gap-2 md:grid-cols-12 md:items-baseline md:gap-6 rounded-md px-1.5 -mx-1.5 py-1 -my-1 transition-all duration-150 active:scale-[0.98] active:bg-muted/50"
                >
                  <time className="md:col-span-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    <SlideUpText inView once={false} split="lines" stagger={0.03} delay={baseDelay}>
                      {post.date}
                    </SlideUpText>
                  </time>
                  <div className="md:col-span-9 min-w-0">
                    <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-muted-foreground break-words">
                      <SlideUpText inView once={false} split="words" stagger={0.03} delay={baseDelay + 0.04}>
                        {post.title}
                      </SlideUpText>
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground line-clamp-2">
                      <SlideUpText inView once={false} split="words" stagger={0.03} delay={baseDelay + 0.08}>
                        {post.excerpt}
                      </SlideUpText>
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Friend Links (Compact Wrap Chips) */}
      <section
        id="teman"
        className="container mx-auto max-w-6xl px-4 scroll-mt-24"
        style={{
          contentVisibility: "auto",
          containIntrinsicSize: "auto 160px",
        }}
      >
        <div className="mb-4">
          <TextScatter
            as="h2"
            text="Friend Links"
            className="font-sans font-bold text-xl sm:text-2xl tracking-tight text-foreground"
          />
          <p className="mt-1 text-sm text-muted-foreground">
            Rekan dan kolega yang juga berkarya di dunia teknologi.
          </p>
        </div>

        <ul className="flex flex-wrap gap-2.5 group/friends">
          {temanData.map((teman) => (
            <li key={teman.link}>
              <a
                href={teman.link}
                target="_blank"
                rel="noopener noreferrer"
                title={teman.domain}
                className="group inline-flex items-center gap-2 rounded-[var(--radius)] border border-border bg-card px-3.5 py-2 text-sm text-foreground transition-all duration-150 active:scale-[0.97] active:bg-foreground active:text-background hover:border-foreground hover:bg-foreground hover:text-background sm:group-hover/friends:opacity-55 sm:hover:!opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-medium">{teman.name}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="size-3.5 shrink-0 opacity-60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                >
                  <path d="M7 7h10v10" />
                  <path d="M7 17 17 7" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Kontak */}
      <div
        style={{
          contentVisibility: "auto",
          containIntrinsicSize: "auto 420px",
        }}
      >
        <Contact />
      </div>
    </div>
  );
}
