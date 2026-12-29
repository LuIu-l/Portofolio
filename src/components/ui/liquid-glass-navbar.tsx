"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface LiquidGlassNavbarProps {
  children: React.ReactNode;
  className?: string;
  scrolled?: boolean;
}

export function LiquidGlassNavbar({
  children,
  className,
  scrolled = false,
}: LiquidGlassNavbarProps) {
  const navRef = React.useRef<HTMLDivElement>(null);
  const highlightRef = React.useRef<HTMLDivElement>(null);
  const rafRef = React.useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    const el = navRef.current;
    const highlight = highlightRef.current;
    if (!el || !highlight || reducedMotion) return;

    let latestX = 0;
    let latestY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      latestX = e.clientX - rect.left;
      latestY = e.clientY - rect.top;

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          highlight.style.setProperty("--lg-x", `${latestX}px`);
          highlight.style.setProperty("--lg-y", `${latestY}px`);
          rafRef.current = null;
        });
      }
    };

    const handlePointerEnter = () => {
      highlight.style.opacity = "1";
    };

    const handlePointerLeave = () => {
      highlight.style.opacity = "0";
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerenter", handlePointerEnter, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerenter", handlePointerEnter);
      el.removeEventListener("pointerleave", handlePointerLeave);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={navRef}
      className={cn(
        "relative mx-auto flex w-full max-w-6xl items-center justify-between overflow-hidden rounded-full border border-border/80 bg-card/70 px-4 py-2.5 backdrop-blur-md backdrop-saturate-150 transition-all duration-200 shadow-theme",
        "before:pointer-events-none before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-primary-foreground/60 before:to-transparent",
        scrolled ? "bg-card/85 border-border" : "bg-card/65 border-border/70",
        className
      )}
    >
      {!reducedMotion && (
        <div
          ref={highlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: 0,
            background:
              "radial-gradient(280px circle at var(--lg-x, 50%) var(--lg-y, 50%), color-mix(in srgb, var(--primary-foreground) 45%, transparent), color-mix(in srgb, var(--accent) 18%, transparent) 45%, transparent 72%)",
          }}
        />
      )}
      <div className="relative z-10 flex w-full items-center justify-between gap-3">
        {children}
      </div>
    </div>
  );
}
