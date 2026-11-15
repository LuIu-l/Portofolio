"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  pullFactor?: number;
  maxDistance?: number;
}

export function MagneticButton({
  children,
  className,
  pullFactor = 0.12, // Dibuat jauh lebih lembut dan subtle (dari sebelumnya 0.35)
  maxDistance = 8,   // Batas pergerakan maksimal hanya 8px agar tidak liar/agresif
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;

    const rawX = (clientX - centerX) * pullFactor;
    const rawY = (clientY - centerY) * pullFactor;

    // Batasi pergerakan agar tetap terkontrol dan presisi
    const x = Math.max(-maxDistance, Math.min(maxDistance, rawX));
    const y = Math.max(-maxDistance, Math.min(maxDistance, rawY));

    setPosition({ x, y });
  }

  function handleMouseLeave() {
    setPosition({ x: 0, y: 0 });
  }

  return (
    <button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        transition: position.x === 0 && position.y === 0 
          ? "transform 0.5s cubic-bezier(0.2, 1, 0.3, 1)" 
          : "transform 0.15s ease-out", // Diberi easing halus saat mengikuti kursor
      }}
      className={cn("relative inline-flex items-center justify-center will-change-transform", className)}
      {...props}
    >
      {children}
    </button>
  );
}
