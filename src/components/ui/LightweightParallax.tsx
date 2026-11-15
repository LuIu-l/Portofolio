"use client";

import { useEffect, useRef } from "react";

interface LightweightParallaxProps {
  className?: string;
  speed?: number; // Kecepatan offset parallax, default 0.15 (-15% sampai 15%)
}

/**
 * Komponen Parallax ultra-ringan berbasis IntersectionObserver & requestAnimationFrame.
 * Menghilangkan kebutuhan overhead `useScroll` dan `useTransform` dari Framer Motion.
 * Transformasi dilakukan via CSS variable atau transform langsung di compositing thread.
 */
export function LightweightParallax({ className = "", speed = 0.15 }: LightweightParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hormati user yang menyalakan prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const container = containerRef.current;
    const target = targetRef.current;
    if (!container || !target) return;

    let isVisible = false;
    let ticking = false;

    const updatePosition = () => {
      if (!isVisible || !container || !target) {
        ticking = false;
        return;
      }

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Hitung progress relatif dari saat elemen masuk viewport (1) ke saat keluar (-1)
      const centerOffset = (rect.top + rect.height / 2) - (windowHeight / 2);
      const normalized = centerOffset / (windowHeight / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, normalized));

      // Berikan offset transform persen
      const translateY = -(clamped * speed * 100);
      target.style.transform = `translate3d(0, ${translateY.toFixed(2)}%, 0)`;

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking && isVisible) {
        window.requestAnimationFrame(updatePosition);
        ticking = true;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          target.style.willChange = "transform";
          updatePosition();
          window.addEventListener("scroll", handleScroll, { passive: true });
        } else {
          target.style.willChange = "auto";
          window.removeEventListener("scroll", handleScroll);
        }
      },
      { rootMargin: "50px 0px 50px 0px" }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [speed]);

  return (
    <div ref={containerRef} className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
      <div ref={targetRef} className={`w-full h-full transition-transform duration-75 ease-out ${className}`} />
    </div>
  );
}
