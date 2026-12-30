"use client";

import * as React from "react";
import Link from "next/link";
import { GithubProject } from "@/lib/github";
import { cn } from "@/lib/utils";

const PROJECT_PREVIEW_MAP: Record<string, string> = {
  "Sppg-sistem": "/images/projects-home/sppg logo no revisi full max.webp",
  "Pantau-dana": "/images/projects-home/pantau dana.webp",
  komunitasai: "/images/projects-home/komunitas.webp",
};

const PREVIEW_IMAGES = [
  "/images/projects-home/sppg logo no revisi full max.webp",
  "/images/projects-home/pantau dana.webp",
  "/images/projects-home/komunitas.webp",
];

interface ProjectShowcaseProps {
  projects: GithubProject[];
}

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const items = projects.slice(0, 5);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [isFinePointer, setIsFinePointer] = React.useState(false);

  const targetRef = React.useRef({ x: 0, y: 0 });
  const currentRef = React.useRef({ x: 0, y: 0 });
  const previewRef = React.useRef<HTMLDivElement>(null);
  const rafRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setIsFinePointer(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (!isFinePointer || activeIndex === null) return;

    const animate = () => {
      const curr = currentRef.current;
      const target = targetRef.current;
      curr.x += (target.x - curr.x) * 0.14;
      curr.y += (target.y - curr.y) * 0.14;

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${curr.x + 24}px, ${curr.y - 90}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isFinePointer, activeIndex]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    targetRef.current = { x: e.clientX, y: e.clientY };
  };

  if (items.length === 0) {
    return (
      <div className="border-y border-border py-12 text-center">
        <p className="text-sm text-muted-foreground mb-4">
          Data proyek sedang tidak dapat dimuat.
        </p>
        <a
          href="https://github.com/LuIu-l"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Kunjungi GitHub
        </a>
      </div>
    );
  }

  return (
    <div
      className="relative"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setActiveIndex(null)}
    >
      <ul className="divide-y divide-border border-y border-border">
        {items.map((proyek, index) => {
          const isDimmed = activeIndex !== null && activeIndex !== index;
          const year = proyek.updated_at
            ? new Date(proyek.updated_at).getFullYear()
            : "2025";

          return (
            <li
              key={proyek.name}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
              className={cn(
                "transition-opacity duration-200",
                isDimmed ? "md:opacity-40" : "opacity-100"
              )}
            >
              <Link
                href={`/proyek/${proyek.name}`}
                className="group grid grid-cols-1 gap-2 py-5 px-1.5 -mx-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-4 transition-all duration-150 active:scale-[0.98] active:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
              >
                <div className="sm:col-span-5 min-w-0">
                  <h3 className="truncate text-lg sm:text-xl font-semibold tracking-tight text-foreground transition-transform duration-200 group-hover:translate-x-1">
                    {proyek.name}
                  </h3>
                </div>
                <div className="sm:col-span-5 min-w-0">
                  <p className="truncate text-sm text-muted-foreground">
                    {proyek.description || proyek.language || "Repository GitHub"}
                  </p>
                </div>
                <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-3 text-xs font-mono text-muted-foreground">
                  <span className="truncate">{proyek.language || "Code"}</span>
                  <span>{year}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Floating Image Preview (Desktop fine pointer only) */}
      {isFinePointer && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed top-0 left-0 z-40 hidden md:block h-[170px] w-[250px] overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-theme transition-opacity duration-200",
            activeIndex !== null ? "opacity-100" : "opacity-0"
          )}
        >
          {activeIndex !== null && (
            <img
              src={
                PROJECT_PREVIEW_MAP[items[activeIndex].name] ??
                PREVIEW_IMAGES[activeIndex % PREVIEW_IMAGES.length]
              }
              alt=""
              className="h-full w-full object-cover"
            />
          )}
        </div>
      )}
    </div>
  );
}
