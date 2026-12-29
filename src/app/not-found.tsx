"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

export default function NotFound() {
  const shouldReduceMotion = useReducedMotion();
  const [focusValue, setFocusValue] = useState<number>(18);
  const [mode, setMode] = useState<"MF" | "AF">("MF");

  const effectiveFocus = shouldReduceMotion ? 50 : focusValue;
  const isFocused = effectiveFocus >= 45 && effectiveFocus <= 55;
  const distanceFromFocus = Math.abs(50 - effectiveFocus);
  const blurPx = shouldReduceMotion || isFocused ? 0 : Math.min(8, (distanceFromFocus / 32) * 8);
  const focusDistanceMeters = (0.4 + (effectiveFocus / 100) * 4.6).toFixed(1);

  const handleAutoFocus = () => {
    setMode("AF");
    setFocusValue(50);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMode("MF");
    setFocusValue(Number(e.target.value));
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="relative w-full max-w-2xl border border-border/80 bg-card/70 rounded-2xl p-5 sm:p-10 md:p-12">
        {/* Viewfinder Corner Brackets */}
        <span aria-hidden="true" className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-slate-900/70" />
        <span aria-hidden="true" className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-slate-900/70" />
        <span aria-hidden="true" className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-slate-900/70" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-slate-900/70" />

        {/* Technical HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-6 sm:mb-8">
          <div className="flex items-center gap-3">
            <span>ERR 404</span>
            <span>{mode}</span>
          </div>
          <div className="flex items-center gap-3">
            <span>{focusDistanceMeters}m</span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors duration-200 ${
                isFocused
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {isFocused ? "FOCUS LOCKED" : "OUT OF FOCUS"}
            </span>
          </div>
        </div>

        {/* Main Content with Dynamic Blur */}
        <div
          className="text-center py-6 transition-[filter] duration-200"
          style={{ filter: `blur(${blurPx.toFixed(2)}px)` }}
        >
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground/80 mb-3">
            Frame Tidak Ditemukan
          </p>
          <h1 className="text-2xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
            404 — Di Luar Fokus
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            Halaman yang Anda cari tidak ada di dalam frame atau sudah dipindahkan. Putar cincin fokus di bawah untuk memperjelas, atau kembali ke beranda.
          </p>
        </div>

        {/* Focus Ring Controls */}
        <div className="mt-8 pt-6 border-t border-border">
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground mb-3">
            <span>FOCUS RING</span>
            <span>{focusValue}%</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <input
              type="range"
              min={0}
              max={100}
              value={focusValue}
              onChange={handleSliderChange}
              aria-label="Focus ring slider"
              className="w-full h-3 sm:h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-slate-900"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleAutoFocus}
              className="shrink-0 px-4 py-2 rounded-lg bg-primary hover:bg-primary text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer"
            >
              Auto Focus
            </motion.button>
          </div>
        </div>

        {/* Always-crisp Navigation Links */}
        <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary text-white text-xs font-semibold transition-colors"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/gallery"
            className="px-4 py-2 rounded-lg border border-border hover:border-slate-400 text-foreground/80 hover:text-foreground text-xs font-semibold transition-colors"
          >
            Lihat Galeri
          </Link>
          <Link
            href="/guestbook"
            className="px-4 py-2 rounded-lg border border-border hover:border-slate-400 text-foreground/80 hover:text-foreground text-xs font-semibold transition-colors"
          >
            Guestbook
          </Link>
        </div>
      </div>
    </div>
  );
}
