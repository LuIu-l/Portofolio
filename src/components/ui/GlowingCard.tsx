"use client";

import { cn } from "@/lib/utils";

interface GlowingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  glowColor?: "primary" | "secondary";
}

export function GlowingCard({ children, className, glowColor = "primary", ...props }: GlowingCardProps) {
  return (
    <div
      {...props}
      className={cn(
        "bg-white rounded-xl p-6 border border-slate-200 transition-all duration-300 ease-out relative group overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5",
        className
      )}
    >
      {/* Subtle top accent line on hover */}
      <div
        className={cn(
          "absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          glowColor === "primary" ? "bg-slate-900" : "bg-slate-500"
        )}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
