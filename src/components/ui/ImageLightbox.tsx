"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface ImageLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  image: { src: string; alt: string } | null;
  layoutId?: string;
}

export function ImageLightbox({ isOpen, onClose, image, layoutId }: ImageLightboxProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Zoom and pan state
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Reset zoom & pan saat image berganti atau lightbox dibuka
  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => {
      setZoomLevel(1);
      setPosition({ x: 0, y: 0 });
    });
    return () => cancelAnimationFrame(raf);
  }, [isOpen, image?.src]);

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const resetZoom = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // Focus trap & keyboard controls (+, -, 0, Escape)
  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "+" || e.key === "=") {
        handleZoomIn();
      } else if (e.key === "-" || e.key === "_") {
        handleZoomOut();
      } else if (e.key === "0") {
        resetZoom();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Zoom berpusat pada koordinat kursor mouse (Cursor-focused zoom)
  const zoomAtPoint = (cursorX: number, cursorY: number, newZoom: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    // Koordinat kursor relatif terhadap pusat container
    const mouseX = cursorX - rect.left - rect.width / 2;
    const mouseY = cursorY - rect.top - rect.height / 2;

    if (newZoom <= 1) {
      setZoomLevel(1);
      setPosition({ x: 0, y: 0 });
      return;
    }

    // Hitung pergeseran posisi agar titik di bawah kursor tetap diam saat zoom
    const zoomRatio = newZoom / zoomLevel;
    const newPosX = mouseX - (mouseX - position.x) * zoomRatio;
    const newPosY = mouseY - (mouseY - position.y) * zoomRatio;

    setZoomLevel(newZoom);
    setPosition({ x: newPosX, y: newPosY });
  };

  // Double click to zoom at mouse position
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (zoomLevel > 1) {
      resetZoom();
    } else {
      zoomAtPoint(e.clientX, e.clientY, 2.5);
    }
  };

  // Mouse wheel zoom mengarah tepat ke posisi kursor mouse
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.25 : 0.8;
    const targetZoom = Math.min(Math.max(zoomLevel * zoomFactor, 1), 4);

    zoomAtPoint(e.clientX, e.clientY, targetZoom);
  };

  // Drag pan handling saat zoom > 1
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <AnimatePresence>
      {isOpen && image && (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-2 md:p-8 backdrop-blur-md select-none"
        >
          {/* Top Control Bar: Zoom Controls & Close Button */}
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="absolute top-4 right-4 z-[110] flex items-center gap-2 bg-black/50 border border-white/20 p-1.5 rounded-full backdrop-blur-md"
          >
            {/* Zoom Out (-) */}
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoomLevel <= 1}
              aria-label="Perkecil zoom"
              className="w-9 h-9 flex items-center justify-center text-white/90 hover:text-white hover:bg-card/15 disabled:opacity-40 disabled:hover:bg-transparent rounded-full transition-colors focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>

            {/* Current Zoom Percentage Button (Click to reset) */}
            <button
              type="button"
              onClick={resetZoom}
              title="Reset Zoom (0)"
              className="text-xs font-semibold px-2 py-1 text-white/90 hover:text-white hover:bg-card/15 rounded-md transition-colors"
            >
              {Math.round(zoomLevel * 100)}%
            </button>

            {/* Zoom In (+) */}
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoomLevel >= 4}
              aria-label="Perbesar zoom"
              className="w-9 h-9 flex items-center justify-center text-white/90 hover:text-white hover:bg-card/15 disabled:opacity-40 disabled:hover:bg-transparent rounded-full transition-colors focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>

            <div className="w-[1px] h-5 bg-card/20 my-auto" />

            {/* Close Button (X) */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Tutup galeri"
              className="w-9 h-9 flex items-center justify-center text-white hover:bg-card/20 rounded-full transition-colors focus:outline-none cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Lightbox Image Viewport */}
          <motion.div
            ref={containerRef}
            layoutId={shouldReduceMotion ? undefined : layoutId}
            initial={shouldReduceMotion ? { opacity: 0, scale: 0.95 } : { scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0, scale: 0.95 } : { scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`relative max-w-5xl max-h-[85vh] w-full h-full flex flex-col items-center justify-center overflow-hidden ${
              zoomLevel > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"
            }`}
          >
            <div 
              onDoubleClick={handleDoubleClick}
              style={{
                transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${zoomLevel})`,
                transformOrigin: "center center",
                transition: isDragging ? "none" : "transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)",
                willChange: "transform",
              }}
              className="relative w-full h-full flex items-center justify-center"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 1200px) 100vw, 1200px"
                className="object-contain rounded-lg pointer-events-none"
                loading="eager"
                draggable={false}
              />
            </div>
            
            {/* Alt text overlay at bottom */}
            {image.alt && zoomLevel === 1 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 border border-white/10 text-white text-xs md:text-sm font-medium px-4 py-2 rounded-full backdrop-blur-sm pointer-events-none"
              >
                {image.alt} • <span className="text-slate-300">Arahkan kursor &amp; scroll untuk zoom ke titik tersebut</span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
