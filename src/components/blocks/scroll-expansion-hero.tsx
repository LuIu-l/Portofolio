"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { TextScramble } from "@/components/ui/TextScramble";

interface ScrollExpandMediaProps {
  mediaType: "video" | "image";
  mediaSrc: string;
  bgImageSrc: string;
  title: string;
  subtitle: string;
  scrollToExpandText?: string;
  className?: string;
}

export function ScrollExpandMedia({
  mediaType,
  mediaSrc,
  bgImageSrc,
  title,
  subtitle,
  scrollToExpandText = "Scroll untuk mulai",
  className,
}: ScrollExpandMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Saat awal (scroll 0): foto kecil/tersembunyi. Saat scroll (0 -> 0.6): foto membesar/reveal dan teks title fade-out
  const mediaScale = useTransform(scrollYProgress, [0, 0.6], shouldReduceMotion ? [1, 1] : [0.4, 1]);
  const mediaRadius = useTransform(scrollYProgress, [0, 0.6], shouldReduceMotion ? ["1rem", "1rem"] : ["2.5rem", "1rem"]);
  const mediaOpacity = useTransform(scrollYProgress, [0, 0.15, 0.6], shouldReduceMotion ? [1, 1, 1] : [0, 0.9, 1]);

  // Judul teks di awal tampil di tengah, saat scroll fade out secara smooth
  const titleOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const titleScale = useTransform(scrollYProgress, [0, 0.25], shouldReduceMotion ? [1, 1] : [1, 0.9]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], shouldReduceMotion ? [1, 1] : [1, 0]);

  const words = title.split(" ");
  const halfIdx = Math.floor(words.length / 2);
  const leftTitle = words.slice(0, halfIdx).join(" ");
  const rightTitle = words.slice(halfIdx).join(" ");

  return (
    <div ref={containerRef} className={cn("relative h-[300vh] w-full", className)}>
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-background">
        
        {/* Background Image (very faint, light treatment) */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${bgImageSrc})` }}
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-50/80 to-slate-50" />

        {/* Title di awal di tengah layar */}
        <motion.div 
          style={{ opacity: titleOpacity, scale: titleScale }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="flex gap-2 md:gap-4 overflow-hidden px-4 w-full justify-center items-center flex-wrap">
            <motion.h1
              initial={shouldReduceMotion ? false : { y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-foreground tracking-tight text-center"
            >
              {title}
            </motion.h1>
          </div>
          <p className="mt-4 text-base md:text-lg text-muted-foreground font-medium tracking-wide text-center">
            <TextScramble text={subtitle} speed={25} />
          </p>
        </motion.div>

        {/* Expanding media — light shadow, no glow */}
        <motion.div
          style={{ 
            scale: mediaScale, 
            borderRadius: mediaRadius,
            opacity: mediaOpacity,
          }}
          className="relative z-20 w-[90vw] md:w-[60vw] aspect-video overflow-hidden shadow-[0_8px_48px_rgba(15,23,42,0.15)] flex items-center justify-center bg-muted border border-border"
        >
          {mediaType === "video" ? (
            <video
              src={mediaSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              className="w-full h-full object-cover"
              aria-label="Video presentasi portofolio"
            />
          ) : (
            <Image
              src={mediaSrc}
              alt="Gambar presentasi portofolio utama"
              fill
              priority
              sizes="(max-width: 768px) 90vw, 60vw"
              className="object-cover"
            />
          )}
        </motion.div>

        {/* Scroll Hint */}
        <motion.div 
          style={{ opacity: hintOpacity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-muted-foreground/80 pointer-events-none"
        >
          <span className="text-xs uppercase tracking-widest mb-2 font-medium">{scrollToExpandText}</span>
          <div className="w-[1px] h-10 bg-gradient-to-b from-slate-400 to-transparent" />
        </motion.div>

      </div>
    </div>
  );
}
