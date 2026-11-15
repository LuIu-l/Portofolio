"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  showViewfinder?: boolean;
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(15, 23, 42, 0.14)", // Pendaran gelap/vignette lembut di bawah kursor
  showViewfinder = true,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, opacity: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  }

  function handleMouseLeave() {
    setCoords((prev) => ({ ...prev, opacity: 0 }));
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-slate-900/10 group overflow-hidden",
        className
      )}
      {...props}
    >
      {/* 1. Dark Inverted Lens Spotlight (Efek bayangan vignette kursor) */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, ${spotlightColor} 0%, rgba(15, 23, 42, 0.04) 40%, transparent 80%)`,
        }}
      />

      {/* 2. Cinematic Viewfinder Camera Brackets (Pure CSS) */}
      {showViewfinder && (
        <div className="pointer-events-none absolute inset-2 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:inset-3">
          {/* Top-Left Bracket */}
          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-slate-900/40 rounded-tl-sm transition-transform duration-300 group-hover:scale-110" />
          {/* Top-Right Bracket */}
          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-slate-900/40 rounded-tr-sm transition-transform duration-300 group-hover:scale-110" />
          {/* Bottom-Left Bracket */}
          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-slate-900/40 rounded-bl-sm transition-transform duration-300 group-hover:scale-110" />
          {/* Bottom-Right Bracket */}
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-slate-900/40 rounded-br-sm transition-transform duration-300 group-hover:scale-110" />
        </div>
      )}

      {/* Top accent highlight bar */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-slate-900 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Card Content */}
      <div className="relative z-10 flex flex-col h-full">{children}</div>
    </div>
  );
}
