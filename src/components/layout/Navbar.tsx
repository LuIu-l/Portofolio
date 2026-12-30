"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { LiquidGlassNavbar } from "@/components/ui/liquid-glass-navbar";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Proyek", href: "/proyek" },
  { name: "Blog", href: "/blog" },
  { name: "Gallery", href: "/gallery" },
  { name: "Guestbook", href: "/guestbook" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isGallery = pathname === "/gallery";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const lastYRef = useRef(0);
  const anchorYRef = useRef(0);
  const dirRef = useRef<"up" | "down" | null>(null);
  const sliderCompleteRef = useRef(false);

  // Route flag for /gallery top padding removal & scroll accumulator auto-hide
  useEffect(() => {
    const html = document.documentElement;
    if (!isGallery) {
      delete html.dataset.route;
      const raf = requestAnimationFrame(() => setIsVisible(true));
      sliderCompleteRef.current = false;
      dirRef.current = null;
      return () => cancelAnimationFrame(raf);
    }

    html.dataset.route = "gallery";
    lastYRef.current = Math.max(0, window.scrollY);
    anchorYRef.current = lastYRef.current;
    dirRef.current = null;

    const onSliderState = (e: Event) => {
      const detail = (e as CustomEvent<{ complete?: boolean }>).detail;
      if (detail?.complete) {
        sliderCompleteRef.current = true;
        setIsVisible(true);
      } else {
        sliderCompleteRef.current = false;
      }
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const y = Math.max(0, window.scrollY);

        // Fallback check on ScrollGallery / pin-spacer bottom position
        const sliderEl = document.querySelector<HTMLElement>(
          '[data-gallery-slider="true"]'
        );
        const pinContainer = sliderEl?.closest(".pin-spacer") ?? sliderEl;
        if (pinContainer) {
          const rect = pinContainer.getBoundingClientRect();
          if (rect.bottom <= 80) {
            sliderCompleteRef.current = true;
            setIsVisible(true);
            lastYRef.current = y;
            return;
          }
        }

        const diff = y - lastYRef.current;
        if (diff !== 0) {
          const nextDir = diff > 0 ? "down" : "up";
          if (nextDir !== dirRef.current) {
            dirRef.current = nextDir;
            anchorYRef.current = lastYRef.current;
          }
          const moved = Math.abs(y - anchorYRef.current);
          if (sliderCompleteRef.current) {
            setIsVisible(true);
          } else if (nextDir === "up" && moved >= 12) {
            setIsVisible(true);
          } else if (nextDir === "down" && moved >= 18) {
            setIsVisible(false);
            setIsMenuOpen(false);
          }
          lastYRef.current = y;
        }
      });
    };

    window.addEventListener("gallery-slider-state", onSliderState);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("gallery-slider-state", onSliderState);
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      delete html.dataset.route;
      sliderCompleteRef.current = false;
      dirRef.current = null;
      setIsVisible(true);
    };
  }, [isGallery]);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-[80] w-full overflow-x-clip px-3 pt-3 sm:px-4 sm:pt-4 transition-all duration-[260ms] motion-reduce:transition-none",
          isGallery && !isVisible
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 pointer-events-auto"
        )}
      >
        <nav aria-label="Navigasi Utama">
          <LiquidGlassNavbar scrolled={isScrolled}>
            {/* Brand / Logo */}
            <Link
              href="/"
              onClick={() => setIsMenuOpen(false)}
              className="shrink-0 rounded-full px-2.5 py-1 text-base sm:text-lg font-bold tracking-tight text-foreground transition-colors duration-200 hover:text-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Alif I.A.A.
            </Link>

            {/* Desktop Links + ThemeSwitcher */}
            <div className="hidden md:flex items-center gap-2">
              <ul className="flex items-center gap-1">
                {navLinks.map((link) => {
                  const active = isRouteActive(link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-primary text-primary-foreground shadow-theme"
                            : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                        )}
                      >
                        {link.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
              <ThemeSwitcher />
            </div>

            {/* Mobile Controls */}
            <div className="flex md:hidden items-center gap-2">
              <ThemeSwitcher />
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-card/60 text-foreground transition-colors duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                aria-expanded={isMenuOpen}
                aria-controls="mobile-nav-drawer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <AnimatePresence initial={false} mode="wait">
                    {isMenuOpen ? (
                      <motion.g
                        key="close"
                        initial={{ opacity: 0, rotate: -45 }}
                        animate={{ opacity: 1, rotate: 0 }}
                        exit={{ opacity: 0, rotate: 45 }}
                        transition={{ duration: 0.16 }}
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </motion.g>
                    ) : (
                      <motion.g
                        key="open"
                        initial={{ opacity: 0, rotate: 45 }}
                        animate={{ opacity: 1, rotate: 0 }}
                        exit={{ opacity: 0, rotate: -45 }}
                        transition={{ duration: 0.16 }}
                      >
                        <line x1="4" x2="20" y1="6" y2="6" />
                        <line x1="4" x2="20" y1="12" y2="12" />
                        <line x1="4" x2="20" y1="18" y2="18" />
                      </motion.g>
                    )}
                  </AnimatePresence>
                </svg>
              </button>
            </div>
          </LiquidGlassNavbar>
        </nav>
      </header>

      {/* Mobile Glass Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-[70] bg-foreground/20 backdrop-blur-xs md:hidden"
              aria-hidden="true"
            />

            <motion.div
              id="mobile-nav-drawer"
              key="drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-[4.75rem] left-3 right-3 z-[75] overflow-x-clip rounded-2xl border border-border bg-card/90 p-2 backdrop-blur-xl shadow-theme md:hidden"
            >
              <ul className="flex flex-col gap-1">
                {navLinks.map((link, index) => {
                  const active = isRouteActive(link.href);
                  return (
                    <motion.li
                      key={link.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.18,
                        delay: index * 0.035,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={cn(
                          "flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground/85 hover:bg-muted hover:text-foreground"
                        )}
                      >
                        {link.name}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
