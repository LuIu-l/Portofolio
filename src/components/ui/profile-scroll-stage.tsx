"use client";

import * as React from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

/**
 * KONFIGURASI ASET & ALIGNMENT (`public/images/Profile/`).
 * Ubah angka `translateX`, `translateY`, dan `scale` di bawah jika posisi
 * subjek/latar meleset beberapa persen saat dicek di browser.
 */
export const PROFILE_STORY_DATA = {
  bg1: {
    src: "/images/Profile/bg-1.webp",
    alt: "Latar tahap 1 — koridor",
    className: "object-cover object-[center_72%] scale-[1.03]",
  },
  bg2: {
    src: "/images/Profile/bg-2.webp",
    alt: "Latar tahap 3 — studio",
    className: "object-cover object-[center_60%] scale-[1.04]",
  },
  orang1: {
    src: "/images/Profile/orang-1.webp",
    alt: "Alif Ikhwan — foto tahap 1",
    translateX: "-3%",
    translateY: "0%",
    scale: 1.22,
    filterClassName:
      "brightness-[0.94] contrast-[1.03] saturate-[0.96] drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]",
  },
  orang2: {
    src: "/images/Profile/orang-2.webp",
    alt: "Alif Ikhwan — foto tahap 2",
    translateX: "4%",
    translateY: "19%",
    scale: 1.28,
    filterClassName:
      "brightness-[0.96] contrast-[1.03] saturate-[0.97] drop-shadow-[0_14px_24px_rgba(0,0,0,0.26)]",
  },
};

type EdgeSide = "left" | "right" | "top" | "bottom";

interface BadgeSnap {
  side: EdgeSide;
  ratio: number;
}

interface FloatingSkillConfig {
  id: string;
  label: string;
  symbol: string;
  symbolClass: string;
  tooltipClass: string;
  initialSnap: BadgeSnap;
  floatX: number[];
  floatY: number[];
  floatRotate: number[];
  duration: number;
}

const FLOATING_SKILLS: FloatingSkillConfig[] = [
  {
    id: "abliteration",
    label: "LLM Abliteration",
    symbol: "⟁",
    symbolClass: "text-base sm:text-lg",
    tooltipClass: "left-1/2 -translate-x-1/2 bottom-full mb-2",
    initialSnap: { side: "bottom", ratio: 0.22 },
    floatX: [0, 3, -2, 0],
    floatY: [0, -6, 2, 0],
    floatRotate: [0, 4, -3, 0],
    duration: 4.6,
  },
  {
    id: "programmer",
    label: "Programmer",
    symbol: "</>",
    symbolClass: "text-xs sm:text-sm tracking-tighter",
    tooltipClass: "left-1/2 -translate-x-1/2 bottom-full mb-2",
    initialSnap: { side: "left", ratio: 0.14 },
    floatX: [0, -3, 2, 0],
    floatY: [0, -5, 3, 0],
    floatRotate: [0, -4, 3, 0],
    duration: 5.2,
  },
  {
    id: "networking",
    label: "Networking",
    symbol: "⌘",
    symbolClass: "text-base sm:text-lg",
    tooltipClass: "left-0 bottom-full mb-2",
    initialSnap: { side: "left", ratio: 0.72 },
    floatX: [0, 2, -3, 0],
    floatY: [0, 4, -6, 0],
    floatRotate: [0, 3, -4, 0],
    duration: 4.9,
  },
  {
    id: "ai-llm",
    label: "AI & LLM",
    symbol: "✳\uFE0E",
    symbolClass: "text-base sm:text-lg",
    tooltipClass: "right-0 bottom-full mb-2",
    initialSnap: { side: "right", ratio: 0.78 },
    floatX: [0, -2, 3, 0],
    floatY: [0, -7, 2, 0],
    floatRotate: [0, -3, 4, 0],
    duration: 5.8,
  },
  {
    id: "uiux",
    label: "UI/UX Design",
    symbol: "◈",
    symbolClass: "text-base sm:text-lg",
    tooltipClass: "right-0 bottom-full mb-2",
    initialSnap: { side: "right", ratio: 0.2 },
    floatX: [0, 3, -2, 0],
    floatY: [0, 3, -5, 0],
    floatRotate: [0, 4, -2, 0],
    duration: 4.3,
  },
  {
    id: "photo",
    label: "Photography",
    symbol: "◎",
    symbolClass: "text-base sm:text-lg",
    tooltipClass: "left-0 bottom-full mb-2",
    initialSnap: { side: "left", ratio: 0.44 },
    floatX: [0, -3, 2, 0],
    floatY: [0, -5, 4, 0],
    floatRotate: [0, 3, -3, 0],
    duration: 5.5,
  },
  {
    id: "video",
    label: "Videography",
    symbol: "▶\uFE0E",
    symbolClass: "text-xs sm:text-sm",
    tooltipClass: "left-1/2 -translate-x-1/2 bottom-full mb-2",
    initialSnap: { side: "bottom", ratio: 0.78 },
    floatX: [0, -2, 3, 0],
    floatY: [0, -4, 3, 0],
    floatRotate: [0, -4, 2, 0],
    duration: 6.1,
  },
];

function getInitialSnaps(): Record<string, BadgeSnap> {
  const map: Record<string, BadgeSnap> = {};
  for (const skill of FLOATING_SKILLS) {
    map[skill.id] = skill.initialSnap;
  }
  return map;
}

function getEdgePoint(
  snap: BadgeSnap,
  width: number,
  height: number,
  isDesktop: boolean
): { x: number; y: number } {
  const offset = isDesktop ? -14 : 22;
  const pad = isDesktop ? 24 : 28;
  const usableW = Math.max(1, width - pad * 2);
  const usableH = Math.max(1, height - pad * 2);

  switch (snap.side) {
    case "left":
      return { x: offset, y: pad + snap.ratio * usableH };
    case "right":
      return { x: width - offset, y: pad + snap.ratio * usableH };
    case "top":
      return { x: pad + snap.ratio * usableW, y: offset };
    case "bottom":
      return { x: pad + snap.ratio * usableW, y: height - offset };
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function snapToNearestEdge(
  cx: number,
  cy: number,
  width: number,
  height: number,
  isDesktop: boolean,
  otherPoints: { x: number; y: number }[]
): BadgeSnap {
  const offset = isDesktop ? -14 : 22;
  const pad = isDesktop ? 24 : 28;
  const usableW = Math.max(1, width - pad * 2);
  const usableH = Math.max(1, height - pad * 2);

  const clampedX = Math.max(pad, Math.min(width - pad, cx));
  const clampedY = Math.max(pad, Math.min(height - pad, cy));

  const candidates: { side: EdgeSide; x: number; y: number; ratio: number }[] = [
    { side: "left", x: offset, y: clampedY, ratio: clamp01((clampedY - pad) / usableH) },
    { side: "right", x: width - offset, y: clampedY, ratio: clamp01((clampedY - pad) / usableH) },
    { side: "top", x: clampedX, y: offset, ratio: clamp01((clampedX - pad) / usableW) },
    { side: "bottom", x: clampedX, y: height - offset, ratio: clamp01((clampedX - pad) / usableW) },
  ];

  let best = candidates[0];
  let bestDist = Math.hypot(cx - best.x, cy - best.y);

  for (let i = 1; i < candidates.length; i++) {
    const c = candidates[i];
    const d = Math.hypot(cx - c.x, cy - c.y);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }

  // Anti-overlap: if another badge is within 48px, shift along the same edge by ~52px
  const edgeLen = best.side === "left" || best.side === "right" ? usableH : usableW;
  const shiftRatio = 52 / edgeLen;
  let finalRatio = best.ratio;

  const isTooClose = (r: number) => {
    const p = getEdgePoint({ side: best.side, ratio: r }, width, height, isDesktop);
    return otherPoints.some((o) => Math.hypot(p.x - o.x, p.y - o.y) < 48);
  };

  if (isTooClose(finalRatio)) {
    const plus = clamp01(finalRatio + shiftRatio);
    const minus = clamp01(finalRatio - shiftRatio);
    if (!isTooClose(plus)) {
      finalRatio = plus;
    } else if (!isTooClose(minus)) {
      finalRatio = minus;
    }
  }

  return { side: best.side, ratio: finalRatio };
}

interface ProfileScrollStageProps {
  targetRef: React.RefObject<HTMLElement | null>;
}

export function ProfileScrollStage({ targetRef }: ProfileScrollStageProps) {
  const reducedMotion = useReducedMotion();
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [snaps, setSnaps] = React.useState<Record<string, BadgeSnap>>(getInitialSnaps);
  const [mobileStage, setMobileStage] = React.useState<0 | 1 | 2>(0);
  const swipeStartXRef = React.useRef<number | null>(null);
  const [frameSize, setFrameSize] = React.useState({
    width: 320,
    height: 400,
    isDesktop: false,
  });
  const frameRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setFrameSize({
        width: rect.width || 320,
        height: rect.height || 400,
        isDesktop: window.innerWidth >= 768,
      });
    };

    const raf = requestAnimationFrame(update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 26,
    mass: 0.45,
    restDelta: 0.001,
  });

  // Tahap 1 -> 2 (0.14 - 0.44, sedikit stagger agar tenang dan tidak menumpuk lama)
  const orang1Opacity = useTransform(smoothProgress, [0, 0.14, 0.34, 1], [1, 1, 0, 0]);
  const orang1Y = useTransform(smoothProgress, [0, 0.14, 0.34, 1], [0, 0, -10, -10]);

  const orang2Opacity = useTransform(smoothProgress, [0, 0.24, 0.44, 1], [0, 0, 1, 1]);
  const orang2Y = useTransform(smoothProgress, [0, 0.24, 0.44, 1], [14, 14, 0, 0]);

  // Tahap 2 -> 3 (0.56 - 0.86, lebar 30%): orang2 terkunci, bg2 menyapu naik + settle scale
  const bg1Opacity = useTransform(smoothProgress, [0, 0.66, 0.86, 1], [1, 1, 0.2, 0.2]);
  const bg2Clip = useTransform(
    smoothProgress,
    [0, 0.56, 0.86, 1],
    [
      "inset(100% 0% 0% 0%)",
      "inset(100% 0% 0% 0%)",
      "inset(0% 0% 0% 0%)",
      "inset(0% 0% 0% 0%)",
    ]
  );
  const bg2Scale = useTransform(smoothProgress, [0, 0.56, 0.86, 1], [1.04, 1.04, 1.0, 1.0]);

  // Ambient tint lembut ungu-abu untuk menyatukan orang2 ke bg2 di Tahap 3
  const ambientTintOpacity = useTransform(
    smoothProgress,
    [0, 0.56, 0.86, 1],
    [0, 0, 0.08, 0.08]
  );
  // Grounding gradient melembut saat bg2 aktif
  const groundingOpacity = useTransform(
    smoothProgress,
    [0, 0.56, 0.86, 1],
    [1, 1, 0.48, 0.48]
  );

  if (reducedMotion) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {[
          {
            key: "01",
            bg: PROFILE_STORY_DATA.bg1,
            fg: PROFILE_STORY_DATA.orang1,
          },
          {
            key: "02",
            bg: PROFILE_STORY_DATA.bg1,
            fg: PROFILE_STORY_DATA.orang2,
          },
          {
            key: "03",
            bg: PROFILE_STORY_DATA.bg2,
            fg: PROFILE_STORY_DATA.orang2,
          },
        ].map((item) => (
          <div
            key={item.key}
            className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] border border-border bg-muted"
          >
            <img
              src={item.bg.src}
              alt={item.bg.alt}
              className={`absolute inset-0 h-full w-full ${item.bg.className}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            <img
              src={item.fg.src}
              alt={item.fg.alt}
              className={`absolute inset-0 h-full w-full object-contain object-bottom origin-bottom ${item.fg.filterClassName}`}
              style={{
                transformOrigin: "50% 100%",
                transform: `translate(${item.fg.translateX}, ${item.fg.translateY}) scale(${item.fg.scale})`,
              }}
            />
          </div>
        ))}
      </div>
    );
  }

  const isMobile = !frameSize.isDesktop;

  const handleMobileCycle = () => {
    if (!isMobile) return;
    setMobileStage((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
  };

  const handleMobilePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile) return;
    swipeStartXRef.current = e.clientX;
  };

  const handleMobilePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile || swipeStartXRef.current === null) return;
    const dx = e.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(dx) > 36) {
      setMobileStage((prev) =>
        (dx < 0 ? (prev + 1) % 3 : (prev + 2) % 3) as 0 | 1 | 2
      );
    }
  };

  const orang1MobileScale = Number((PROFILE_STORY_DATA.orang1.scale * 0.88).toFixed(2));
  const orang2MobileScale = Number((PROFILE_STORY_DATA.orang2.scale * 0.88).toFixed(2));

  return (
    <div className="relative w-full">
      <div
        ref={frameRef}
        onClick={handleMobileCycle}
        onPointerDown={handleMobilePointerDown}
        onPointerUp={handleMobilePointerUp}
        onPointerCancel={() => {
          swipeStartXRef.current = null;
        }}
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius)] border border-border bg-muted shadow-theme ${
          isMobile ? "cursor-pointer select-none active:scale-[0.99] transition-transform duration-150" : ""
        }`}
      >
        {/* Background 1 (locked during 1 -> 2) */}
        {isMobile ? (
          <motion.div
            key="bg1-mobile"
            initial={{ opacity: 1 }}
            animate={{ opacity: mobileStage === 2 ? 0.2 : 1 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-[opacity]"
          >
            <img
              src={PROFILE_STORY_DATA.bg1.src}
              alt={PROFILE_STORY_DATA.bg1.alt}
              className={`h-full w-full ${PROFILE_STORY_DATA.bg1.className}`}
            />
          </motion.div>
        ) : (
          <motion.div
            key="bg1-desktop"
            style={{ opacity: bg1Opacity }}
            className="absolute inset-0 will-change-[opacity]"
          >
            <img
              src={PROFILE_STORY_DATA.bg1.src}
              alt={PROFILE_STORY_DATA.bg1.alt}
              className={`h-full w-full ${PROFILE_STORY_DATA.bg1.className}`}
            />
          </motion.div>
        )}

        {/* Background 2 (outer motion.div handles clip-path & settle scale; inner img handles static framing) */}
        {isMobile ? (
          <motion.div
            key="bg2-mobile"
            initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.04, opacity: 0 }}
            animate={{
              clipPath:
                mobileStage === 2
                  ? "inset(0% 0% 0% 0%)"
                  : "inset(100% 0% 0% 0%)",
              scale: mobileStage === 2 ? 1 : 1.04,
              opacity: mobileStage === 2 ? 1 : 0,
            }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 will-change-[clip-path,transform,opacity]"
          >
            <img
              src={PROFILE_STORY_DATA.bg2.src}
              alt={PROFILE_STORY_DATA.bg2.alt}
              className={`h-full w-full ${PROFILE_STORY_DATA.bg2.className}`}
            />
          </motion.div>
        ) : (
          <motion.div
            key="bg2-desktop"
            style={{ clipPath: bg2Clip, scale: bg2Scale }}
            className="pointer-events-none absolute inset-0 will-change-[clip-path,transform]"
          >
            <img
              src={PROFILE_STORY_DATA.bg2.src}
              alt={PROFILE_STORY_DATA.bg2.alt}
              className={`h-full w-full ${PROFILE_STORY_DATA.bg2.className}`}
            />
          </motion.div>
        )}

        {/* Grounding gradient (under subjects, softens when bg2 enters) */}
        {isMobile ? (
          <motion.div
            key="ground-mobile"
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={{ opacity: mobileStage === 2 ? 0.48 : 1 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
          />
        ) : (
          <motion.div
            key="ground-desktop"
            aria-hidden="true"
            style={{ opacity: groundingOpacity }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
          />
        )}

        {/* Subject 1 (outer motion.div = scroll animation; inner img = static alignment & color filter) */}
        {isMobile ? (
          <motion.div
            key="orang1-mobile"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: mobileStage === 0 ? 1 : 0, y: mobileStage === 0 ? 0 : -12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-[opacity,transform]"
          >
            <img
              src={PROFILE_STORY_DATA.orang1.src}
              alt={PROFILE_STORY_DATA.orang1.alt}
              className={`h-full w-full object-contain object-bottom origin-bottom ${PROFILE_STORY_DATA.orang1.filterClassName}`}
              style={{
                transformOrigin: "50% 100%",
                transform: `translate(${PROFILE_STORY_DATA.orang1.translateX}, ${PROFILE_STORY_DATA.orang1.translateY}) scale(${orang1MobileScale})`,
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="orang1-desktop"
            style={{ opacity: orang1Opacity, y: orang1Y }}
            className="absolute inset-0 will-change-[opacity,transform]"
          >
            <img
              src={PROFILE_STORY_DATA.orang1.src}
              alt={PROFILE_STORY_DATA.orang1.alt}
              className={`h-full w-full object-contain object-bottom origin-bottom ${PROFILE_STORY_DATA.orang1.filterClassName}`}
              style={{
                transformOrigin: "50% 100%",
                transform: `translate(${PROFILE_STORY_DATA.orang1.translateX}, ${PROFILE_STORY_DATA.orang1.translateY}) scale(${PROFILE_STORY_DATA.orang1.scale})`,
              }}
            />
          </motion.div>
        )}

        {/* Subject 2 (locked during 2 -> 3) */}
        {isMobile ? (
          <motion.div
            key="orang2-mobile"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: mobileStage >= 1 ? 1 : 0, y: mobileStage >= 1 ? 0 : 12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 will-change-[opacity,transform]"
          >
            <img
              src={PROFILE_STORY_DATA.orang2.src}
              alt={PROFILE_STORY_DATA.orang2.alt}
              className={`h-full w-full object-contain object-bottom origin-bottom ${PROFILE_STORY_DATA.orang2.filterClassName}`}
              style={{
                transformOrigin: "50% 100%",
                transform: `translate(${PROFILE_STORY_DATA.orang2.translateX}, ${PROFILE_STORY_DATA.orang2.translateY}) scale(${orang2MobileScale})`,
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="orang2-desktop"
            style={{ opacity: orang2Opacity, y: orang2Y }}
            className="pointer-events-none absolute inset-0 will-change-[opacity,transform]"
          >
            <img
              src={PROFILE_STORY_DATA.orang2.src}
              alt={PROFILE_STORY_DATA.orang2.alt}
              className={`h-full w-full object-contain object-bottom origin-bottom ${PROFILE_STORY_DATA.orang2.filterClassName}`}
              style={{
                transformOrigin: "50% 100%",
                transform: `translate(${PROFILE_STORY_DATA.orang2.translateX}, ${PROFILE_STORY_DATA.orang2.translateY}) scale(${PROFILE_STORY_DATA.orang2.scale})`,
              }}
            />
          </motion.div>
        )}

        {/* Subtle ambient cool studio tint on Stage 3 */}
        {isMobile ? (
          <motion.div
            key="tint-mobile"
            aria-hidden="true"
            style={{ backgroundColor: "#7c7394" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: mobileStage === 2 ? 0.08 : 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          />
        ) : (
          <motion.div
            key="tint-desktop"
            aria-hidden="true"
            style={{ opacity: ambientTintOpacity, backgroundColor: "#7c7394" }}
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          />
        )}
      </div>

      {/* Mobile 3-stage control pill (outside bottom of frame) */}
      <div className="mt-3.5 flex items-center justify-center gap-1.5 md:hidden" role="group" aria-label="Pilih tahap foto profil">
        {[
          { num: "01", label: "Awal" },
          { num: "02", label: "Fokus" },
          { num: "03", label: "Studio" },
        ].map((item, idx) => {
          const active = mobileStage === idx;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => setMobileStage(idx as 0 | 1 | 2)}
              aria-label={`Tahap ${item.num}: ${item.label}`}
              aria-pressed={active}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                active
                  ? "border-foreground bg-foreground text-background shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="font-mono text-[10px] opacity-80">{item.num}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Skill Icon Badges with Magnetic Edge-Snap & Organic Float */}
      {FLOATING_SKILLS.map((skill, i) => {
        const isDragging = draggingId === skill.id;
        const snap = snaps[skill.id] ?? skill.initialSnap;
        const pos = getEdgePoint(
          snap,
          frameSize.width,
          frameSize.height,
          frameSize.isDesktop
        );
        return (
          <motion.div
            key={skill.id}
            drag
            dragMomentum={false}
            animate={{ x: pos.x, y: pos.y }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 24,
              mass: 0.7,
            }}
            whileDrag={{
              scale: 1.16,
              rotate: i % 2 === 0 ? -8 : 8,
              zIndex: 60,
            }}
            whileHover={{ scale: 1.1 }}
            onDragStart={() => setDraggingId(skill.id)}
            onDragEnd={(event) => {
              setDraggingId(null);
              const el = frameRef.current;
              const badgeEl = event.currentTarget as HTMLElement | null;
              if (!el || !badgeEl) return;
              const frameRect = el.getBoundingClientRect();
              const badgeRect = badgeEl.getBoundingClientRect();
              const cx = badgeRect.left - frameRect.left + badgeRect.width / 2;
              const cy = badgeRect.top - frameRect.top + badgeRect.height / 2;
              const isDesktop = window.innerWidth >= 768;

              setSnaps((prev) => {
                const otherPoints = FLOATING_SKILLS.filter(
                  (s) => s.id !== skill.id
                ).map((s) =>
                  getEdgePoint(
                    prev[s.id] ?? s.initialSnap,
                    frameRect.width,
                    frameRect.height,
                    isDesktop
                  )
                );
                const nextSnap = snapToNearestEdge(
                  cx,
                  cy,
                  frameRect.width,
                  frameRect.height,
                  isDesktop,
                  otherPoints
                );
                return { ...prev, [skill.id]: nextSnap };
              });
            }}
            aria-label={skill.label}
            className="group absolute left-0 top-0 -ml-[18px] -mt-[18px] sm:-ml-6 sm:-mt-6 z-30 cursor-grab active:cursor-grabbing touch-none select-none"
          >
            <motion.div
              animate={
                isDragging || reducedMotion
                  ? { x: 0, y: 0, rotate: 0 }
                  : {
                      x: skill.floatX,
                      y: skill.floatY,
                      rotate: skill.floatRotate,
                    }
              }
              transition={
                isDragging || reducedMotion
                  ? { duration: 0.15 }
                  : {
                      duration: skill.duration,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              className="flex size-9 sm:size-12 items-center justify-center rounded-xl border border-background/15 bg-foreground text-background shadow-lg transition-shadow hover:ring-2 hover:ring-foreground/30"
            >
              <span
                aria-hidden="true"
                className={`font-mono font-semibold leading-none select-none ${skill.symbolClass}`}
              >
                {skill.symbol}
              </span>
            </motion.div>
            {!isDragging && (
              <span
                role="tooltip"
                className={`pointer-events-none absolute z-30 whitespace-nowrap rounded-md border border-background/15 bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 ${skill.tooltipClass}`}
              >
                {skill.label}
              </span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
