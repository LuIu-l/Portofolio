"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TextScatterProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  radius?: number;
  strength?: number;
  rotate?: number;
}

function deterministicSign(index: number): number {
  const v = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v) > 0.5 ? 1 : -1;
}

function deterministicFactor(index: number): number {
  const v = Math.sin(index * 45.164 + 19.19) * 14375.5453;
  return 0.45 + (v - Math.floor(v)) * 0.55;
}

export function TextScatter({
  text,
  className,
  as = "h2",
  radius = 90,
  strength = 26,
  rotate = 18,
}: TextScatterProps) {
  const Tag = as;
  const shouldReduceMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLElement | null>(null);
  const charRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const rectsRef = React.useRef<{ cx: number; cy: number }[]>([]);
  const rafRef = React.useRef<number | null>(null);
  const lastPointerRef = React.useRef<{ x: number; y: number } | null>(null);
  const [isFinePointer, setIsFinePointer] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(false);

  const words = React.useMemo(() => text.split(" "), [text]);

  const flatCharCount = React.useMemo(
    () => words.reduce((acc, w) => acc + Array.from(w).length, 0),
    [words]
  );

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setIsFinePointer(mq.matches);
    const raf = requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);

  React.useEffect(() => {
    if (shouldReduceMotion) {
      const raf = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldReduceMotion]);

  const measureRects = React.useCallback(() => {
    const next: { cx: number; cy: number }[] = [];
    for (let i = 0; i < flatCharCount; i++) {
      const el = charRefs.current[i];
      if (!el) {
        next.push({ cx: 0, cy: 0 });
        continue;
      }
      const r = el.getBoundingClientRect();
      next.push({ cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
    }
    rectsRef.current = next;
  }, [flatCharCount]);

  React.useEffect(() => {
    if (!isFinePointer || shouldReduceMotion) return;
    const invalidate = () => {
      rectsRef.current = [];
    };
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true });
    return () => {
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("scroll", invalidate);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isFinePointer, shouldReduceMotion]);

  const handlePointerEnter = React.useCallback(() => {
    if (shouldReduceMotion || !isFinePointer) return;
    measureRects();
  }, [isFinePointer, measureRects, shouldReduceMotion]);

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (shouldReduceMotion || !isFinePointer) return;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const pt = lastPointerRef.current;
        if (!pt) return;

        if (rectsRef.current.length !== flatCharCount) {
          measureRects();
        }

        const px = pt.x;
        const py = pt.y;

        for (let i = 0; i < flatCharCount; i++) {
          const el = charRefs.current[i];
          const rect = rectsRef.current[i];
          if (!el || !rect) continue;

          const dx = rect.cx - px;
          const dy = rect.cy - py;
          const dist = Math.hypot(dx, dy);

          if (dist < radius && dist > 0.01) {
            const force = 1 - dist / radius;
            const push = strength * force;
            const nx = dx / dist;
            const ny = dy / dist;
            const r =
              rotate * force * deterministicSign(i) * deterministicFactor(i);
            el.style.transform = `translate3d(${nx * push}px, ${ny * push}px, 0) rotate(${r}deg)`;
            el.style.willChange = "transform";
          } else if (el.style.transform) {
            el.style.transform = "";
            el.style.willChange = "";
          }
        }
      });
    },
    [flatCharCount, isFinePointer, measureRects, radius, rotate, shouldReduceMotion, strength]
  );

  const handlePointerLeave = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastPointerRef.current = null;
    for (let i = 0; i < flatCharCount; i++) {
      const el = charRefs.current[i];
      if (!el) continue;
      el.style.transform = "";
      el.style.willChange = "";
    }
  }, [flatCharCount]);

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  let runningIndex = 0;

  return (
    <Tag
      ref={
        containerRef as React.RefObject<
          HTMLHeadingElement & HTMLParagraphElement & HTMLSpanElement
        >
      }
      onPointerEnter={isFinePointer && !shouldReduceMotion ? handlePointerEnter : undefined}
      onPointerMove={isFinePointer && !shouldReduceMotion ? handlePointerMove : undefined}
      onPointerLeave={isFinePointer && !shouldReduceMotion ? handlePointerLeave : undefined}
      className={cn(
        "transition-opacity duration-300",
        isVisible ? "opacity-100" : "opacity-0",
        className
      )}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, wordIdx) => {
        const chars = Array.from(word);
        return (
          <React.Fragment key={`${word}-${wordIdx}`}>
            <span
              aria-hidden="true"
              className="inline-flex whitespace-nowrap"
            >
              {chars.map((char) => {
                const idx = runningIndex++;
                return (
                  <span
                    key={`${char}-${idx}`}
                    ref={(el) => {
                      charRefs.current[idx] = el;
                    }}
                    className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {wordIdx < words.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}
