"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { TextScatter } from "@/components/ui/text-scatter";

export interface PocketPrint {
  id: string;
  title: string;
  image?: string;
  card?: boolean;
  description: string;
  note: string[];
  sign: string;
  label?: string;
  sublabel?: string;
}

/**
 * DATA PLACEHOLDER — Silakan ganti headline, deskripsi, foto lokal, dan catatan belakang di sini.
 */
export const PHOTO_POCKET_DATA = {
  headline: ["Develops code.", "Frames light.", "Keeps stories."],
  defaultDescription:
    "Alif Ikhwan Aulad Alhafidz\nBuilding with logic, designing with purpose, and capturing stories through a lens.",
  prints: [
    {
      id: "print-1",
      title: "Foto Keluarga",
      image: "/images/gallery-home/1.webp",
      description:
        "Tempat pertama yang selalu jadi rumah — tawa sederhana dan kehangatan yang tidak pernah tergantikan.",
      note: [
        "Rumah bukan sekadar dinding,",
        "ia adalah suara yang kita rindukan,",
        "dan tawa yang menenangkan.",
        "Di sinilah aku selalu pulang.",
      ],
      sign: "— Alif I.A.A.",
    },
    {
      id: "print-2",
      title: "Potret Diri",
      image: "/images/gallery-home/2.webp",
      description:
        "Belajar mengenal diri sendiri di antara baris kode, lensa kamera, dan langkah yang terus bertumbuh.",
      note: [
        "Di antara riuh dunia,",
        "aku belajar diam sebentar,",
        "menjadi diri sendiri yang sederhana,",
        "dan terus bertumbuh pelan-pelan.",
      ],
      sign: "— Alif I.A.A.",
    },
    {
      id: "print-3",
      title: "Awal Suka Fotografi",
      image: "/images/gallery-home/3.webp",
      description:
        "Foto yang pertama kali membuatku jatuh cinta pada fotografi — saat sadar cahaya bisa menyimpan perasaan.",
      note: [
        "Satu klik yang tak disangka,",
        "membuka mata pada cahaya.",
        "Sejak hari itu aku sadar,",
        "momen bisa hidup selamanya.",
      ],
      sign: "— Alif I.A.A.",
    },
    {
      id: "print-info",
      title: "Catatan Kecil",
      card: true,
      label: "Bandung · 2026",
      sublabel: "Alif Ikhwan",
      description:
        "Kartu catatan lapangan: gabungan rasa ingin tahu teknis, dokumentasi visual, dan disiplin organisasi.",
      note: [
        "SMK Marhas Margahayu.",
        "Hartaka / Bendahara — Pramuka.",
        "Juara 4 Kreasi Foto Pramuka.",
        "Open for collaboration.",
      ],
      sign: "— Alif Ikhwan",
    },
    {
      id: "print-5",
      title: "Juara 4 Lomba Fotografi",
      image: "/images/gallery-home/5.webp",
      description:
        "Karya yang membawaku meraih Juara 4 dalam lomba fotografi — bukti bahwa rasa dan sudut pandang punya arti.",
      note: [
        "Bukan tentang alat termahal,",
        "tapi mata yang mau menunggu.",
        "Dari frame sederhana ini,",
        "langkah kecil berubah jadi bangga.",
      ],
      sign: "— Alif I.A.A.",
    },
    {
      id: "print-6",
      title: "Karya Lomba Poster",
      image: "/images/gallery-home/6.webp",
      description:
        "Foto yang kupilih untuk lomba poster — menyatukan komposisi visual dengan pesan yang ingin disampaikan.",
      note: [
        "Satu gambar, seribu pesan,",
        "disusun rapi dalam bingkai.",
        "Bicara tanpa banyak kata,",
        "agar maknanya sampai di hati.",
      ],
      sign: "— Alif I.A.A.",
    },
  ] as PocketPrint[],
};

const SLOTS = [
  { x: 169.5, v: 252, a: 7, b: -3.5, z: 1 },
  { x: 343.5, v: 179, a: -12.5, b: -4.5, z: 2 },
  { x: 598, v: 224, a: 4.5, b: 2.5, z: 3 },
  { x: 819, v: 200, a: -8, b: 4.5, z: 5 },
  { x: 1022, v: 246, a: -6.5, b: 4, z: 4 },
  { x: 1301, v: 238, a: 7.7, b: 4.5, z: 6 },
];

const PRINT_RATIO = 0.62;
const MW = 64;
const MH = 104;

interface SpringVal {
  x: number;
  v: number;
  to: number;
  k: number;
  c: number;
}

function spring(x: number, k = 180, c = 22): SpringVal {
  return { x, v: 0, to: x, k, c };
}

function stepSpring(s: SpringVal, dt: number): boolean {
  const f = -s.k * (s.x - s.to) - s.c * s.v;
  s.v += f * dt;
  s.x += s.v * dt;
  if (Math.abs(s.x - s.to) < 0.01 && Math.abs(s.v) < 0.01) {
    s.x = s.to;
    s.v = 0;
    return false;
  }
  return true;
}

interface PrintItemState {
  idx: number;
  slot: number;
  data: PocketPrint;
  el: HTMLDivElement | null;
  x: SpringVal;
  y: SpringVal;
  r: SpringVal;
  s: SpringVal;
  lean: SpringVal;
  rl: SpringVal;
  wave: number;
}

interface LabController {
  setImage: (img: HTMLImageElement) => void;
  rub: (u: number, v: number) => void;
  autoFinish: () => void;
  getCoverage: () => number;
  isFinished: () => boolean;
  render: (now: number) => void;
  dispose: () => void;
}

function createLab(canvas: HTMLCanvasElement): LabController | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
  if (!gl) return null;

  const vsSource = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fsSource = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_img;
    uniform sampler2D u_dev;
    uniform vec2 u_fit;
    uniform float u_time;
    uniform float u_red;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    void main() {
      vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
      vec2 imgUv = (uv - 0.5) * u_fit + 0.5;
      vec3 tex = texture2D(u_img, imgUv).rgb;
      float d = texture2D(u_dev, vec2(v_uv.x, 1.0 - v_uv.y)).r;

      float wet = noise(v_uv * 10.0 + vec2(u_time * 0.08, -u_time * 0.05)) * 0.14;
      float p = clamp(d + (wet - 0.07) * (1.0 - smoothstep(0.7, 1.0, d)), 0.0, 1.0);

      vec3 paper = vec3(0.96, 0.94, 0.90);
      float luma = dot(tex, vec3(0.299, 0.587, 0.114));
      vec3 sepia = vec3(luma * 1.06, luma * 0.92, luma * 0.72);

      // Paper -> Sepia -> Full color
      vec3 stage1 = mix(paper, sepia, smoothstep(0.05, 0.55, p));
      vec3 col = mix(stage1, tex, smoothstep(0.45, 0.98, p));

      // Red safelight overlay that fades when u_red -> 0
      vec3 safeCol = mix(vec3(0.72, 0.08, 0.06), vec3(0.18, 0.02, 0.02), length(v_uv - 0.5) * 1.15);
      col = mix(col, col * vec3(1.15, 0.25, 0.22) + safeCol * 0.35, u_red * 0.78);

      // Fine wet chemical grain
      float grain = (hash(v_uv * 320.0 + fract(u_time)) - 0.5) * 0.045;
      gl_FragColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
    }
  `;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  // Image texture (TEXTURE0)
  const imgTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, imgTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGB,
    1,
    1,
    0,
    gl.RGB,
    gl.UNSIGNED_BYTE,
    new Uint8Array([240, 236, 228])
  );

  // Chemical developing mask buffer (MW x MH, TEXTURE1, LUMINANCE)
  const chem = new Float32Array(MW * MH);
  const dev = new Float32Array(MW * MH);
  const bytes = new Uint8Array(MW * MH);

  const devTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, devTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.LUMINANCE,
    MW,
    MH,
    0,
    gl.LUMINANCE,
    gl.UNSIGNED_BYTE,
    bytes
  );

  gl.uniform1i(gl.getUniformLocation(program, "u_img"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "u_dev"), 1);
  const fitLoc = gl.getUniformLocation(program, "u_fit");
  const timeLoc = gl.getUniformLocation(program, "u_time");
  const redLoc = gl.getUniformLocation(program, "u_red");

  let imgRatio = 1;
  let red = 1;
  let finishing = false;
  let finished = false;
  let lastT = performance.now();

  const getCoverage = () => {
    let sum = 0;
    for (let i = 0; i < chem.length; i++) {
      if (chem[i] > 0.35) sum++;
    }
    return sum / chem.length;
  };

  return {
    setImage(img: HTMLImageElement) {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        imgRatio = img.naturalWidth / img.naturalHeight;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    },
    rub(u: number, v: number) {
      if (finished) return;
      const cx = u * MW;
      const cy = v * MH;
      const rad = 11;
      const r2 = rad * rad;
      const x0 = Math.max(0, Math.floor(cx - rad));
      const x1 = Math.min(MW - 1, Math.ceil(cx + rad));
      const y0 = Math.max(0, Math.floor(cy - rad));
      const y1 = Math.min(MH - 1, Math.ceil(cy + rad));

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const falloff = 1 - d2 / r2;
            const idx = y * MW + x;
            chem[idx] = Math.min(1, chem[idx] + falloff * 0.42);
          }
        }
      }
      if (getCoverage() > 0.5) {
        finishing = true;
      }
    },
    autoFinish() {
      finishing = true;
    },
    getCoverage,
    isFinished() {
      return finished;
    },
    render(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) * 0.001));
      lastT = now;

      let dirty = false;
      for (let i = 0; i < chem.length; i++) {
        if (finishing) {
          chem[i] = Math.min(1, chem[i] + dt * 2.2);
        }
        const diff = chem[i] - dev[i];
        if (Math.abs(diff) > 0.002) {
          dev[i] += diff * Math.min(1, dt * 6.5);
          dirty = true;
        }
        bytes[i] = Math.max(0, Math.min(255, Math.round(dev[i] * 255)));
      }

      if (finishing) {
        red = Math.max(0, red - dt * 1.4);
        if (red === 0 && !dirty) {
          finished = true;
        }
      }

      const a =
        canvas.height > 0 ? canvas.width / canvas.height : PRINT_RATIO;
      const fitX = a < imgRatio ? a / imgRatio : 1;
      const fitY = a < imgRatio ? 1 : imgRatio / a;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, devTex);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        MW,
        MH,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        bytes
      );

      gl.uniform2f(fitLoc, fitX, fitY);
      gl.uniform1f(timeLoc, (now * 0.001) % 100);
      gl.uniform1f(redLoc, red);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteTexture(imgTex);
      gl.deleteTexture(devTex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

interface ActiveModalState {
  idx: number;
  from: { x: number; y: number; w: number; h: number; r: number };
}

export function PhotoPocketHero() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const rowRef = React.useRef<HTMLDivElement>(null);
  const catchRef = React.useRef<HTMLDivElement>(null);
  const printRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const itemsRef = React.useRef<PrintItemState[]>([]);
  const rafRef = React.useRef<number | null>(null);
  const inViewRef = React.useRef(true);
  const lastInteractionRef = React.useRef<number>(0);
  const hoveredIdxRef = React.useRef<number>(-1);
  const draggingRef = React.useRef<{
    idx: number;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Mobile rail swipe spring
  const railPosRef = React.useRef<SpringVal>(spring(0, 120, 22));
  const railMaxRef = React.useRef(0);
  const railDragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startPos: number;
    lastX: number;
    lastT: number;
    vel: number;
    moved: boolean;
  } | null>(null);

  const [hoveredIdx, setHoveredIdx] = React.useState(-1);
  const [isPortrait, setIsPortrait] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [showRailHint, setShowRailHint] = React.useState(false);
  const [railInteracted, setRailInteracted] = React.useState(false);
  const [activeRailIdx, setActiveRailIdx] = React.useState(0);
  const activeRailIdxRef = React.useRef(0);
  const [modal, setModal] = React.useState<ActiveModalState | null>(null);
  const [hiddenIdx, setHiddenIdx] = React.useState<number>(-1);
  const [mounted, setMounted] = React.useState(false);

  // Sync media queries
  React.useEffect(() => {
    lastInteractionRef.current = Date.now();
    const mqRM = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqPort = window.matchMedia("(max-aspect-ratio: 21/20)");
    const sync = () => {
      setMounted(true);
      setReducedMotion(mqRM.matches);
      setIsPortrait(mqPort.matches);
    };
    const raf = requestAnimationFrame(sync);
    mqRM.addEventListener("change", sync);
    mqPort.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mqRM.removeEventListener("change", sync);
      mqPort.removeEventListener("change", sync);
    };
  }, []);

  // Show rail hint pill after 3 seconds on mobile portrait
  React.useEffect(() => {
    if (!isPortrait || railInteracted) return;
    const t = window.setTimeout(() => setShowRailHint(true), 3000);
    return () => window.clearTimeout(t);
  }, [isPortrait, railInteracted]);

  // Compute scale unit u
  const getU = React.useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw / Math.max(1, vh) <= 21 / 20) {
      return Math.min(vw / 390, 1.55);
    }
    return Math.min(vw / 1440, Math.max(vh / 900, 0.62));
  }, []);

  // Initialize spring items
  React.useEffect(() => {
    itemsRef.current = PHOTO_POCKET_DATA.prints.map((data, idx) => ({
      idx,
      slot: idx,
      data,
      el: printRefs.current[idx] ?? null,
      x: spring(0, 170, 20),
      y: spring(0, 170, 20),
      r: spring(0, 160, 19),
      s: spring(1, 200, 22),
      lean: spring(0, 140, 18),
      rl: spring(0, 140, 18),
      wave: 0,
    }));
  }, []);

  // Helper: target pose for an item
  const pose = React.useCallback(
    (it: PrintItemState, portrait: boolean) => {
      const u = getU();
      const rowW = rowRef.current?.clientWidth ?? window.innerWidth;
      const printW = portrait ? 172 * u : 210 * u;
      const printH = printW / PRINT_RATIO;

      if (portrait) {
        const gap = 18 * u;
        const pad = (rowW - printW) / 2;
        const totalW =
          PHOTO_POCKET_DATA.prints.length * (printW + gap) - gap + pad * 2;
        railMaxRef.current = Math.max(0, totalW - rowW);
        const slot = SLOTS[it.slot % SLOTS.length];
        return {
          x: pad + it.slot * (printW + gap) - railPosRef.current.x,
          y: 26 * u + (it.slot % 2 === 0 ? 12 * u : 0),
          r: slot.b * 0.7,
          w: printW,
          h: printH,
        };
      }

      const slot = SLOTS[it.slot % SLOTS.length];
      const baseScale = rowW / 1440;
      const cx = slot.x * baseScale;
      const x = cx - printW / 2;
      const isHov = hoveredIdxRef.current === it.idx;
      const y = (slot.v - 180) * u + (isHov ? -46 * u : 16 * u);
      const r = isHov ? slot.b * 0.25 : slot.a;
      return { x, y, r, w: printW, h: printH };
    },
    [getU]
  );

  const paint = React.useCallback(
    (it: PrintItemState, portrait: boolean) => {
      const el = it.el ?? printRefs.current[it.idx];
      if (!el) return;
      const p = pose(it, portrait);
      const tx = it.x.x + it.lean.x;
      const ty = it.y.x + it.wave;
      const tr = it.r.x + it.rl.x;

      let scaleVal = it.s.x;
      let opacityVal = 1;
      if (portrait) {
        const rowW = rowRef.current?.clientWidth ?? window.innerWidth;
        const centerDist = Math.abs(tx + p.w / 2 - rowW / 2);
        const norm = Math.min(1, centerDist / Math.max(1, p.w * 1.1));
        scaleVal = it.s.x * (1 - norm * 0.06);
        opacityVal = 1 - norm * 0.2;
      }

      // eslint-disable-next-line react-hooks/immutability
      el.style.width = `${p.w}px`;
      el.style.height = `${p.h}px`;
      el.style.opacity = String(opacityVal);
      el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${tr}deg) scale(${scaleVal})`;
      el.style.zIndex =
        draggingRef.current?.idx === it.idx
          ? "30"
          : hoveredIdxRef.current === it.idx
          ? "20"
          : String(SLOTS[it.slot % SLOTS.length].z);
    },
    [pose]
  );

  // Hit test
  const hit = React.useCallback((clientX: number, clientY: number) => {
    const ordered = [...itemsRef.current].sort((a, b) => {
      const za = hoveredIdxRef.current === a.idx ? 99 : SLOTS[a.slot % SLOTS.length].z;
      const zb = hoveredIdxRef.current === b.idx ? 99 : SLOTS[b.slot % SLOTS.length].z;
      return zb - za;
    });
    for (const it of ordered) {
      const el = it.el ?? printRefs.current[it.idx];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return it;
      }
    }
    return null;
  }, []);

  const raise = React.useCallback((idx: number) => {
    hoveredIdxRef.current = idx;
    setHoveredIdx(idx);
    const activeItem = itemsRef.current[idx];
    itemsRef.current.forEach((it) => {
      if (!activeItem || idx === -1) {
        it.lean.to = 0;
        it.rl.to = 0;
        return;
      }
      const d = it.slot - activeItem.slot;
      if (d === 0) {
        it.lean.to = 0;
        it.rl.to = 0;
      } else {
        const sign = d > 0 ? 1 : -1;
        it.lean.to = (sign * 20) / Math.abs(d);
        it.rl.to = (sign * 2.4) / Math.abs(d);
      }
    });
  }, []);

  const reorder = React.useCallback((dragged: PrintItemState, targetSlot: number) => {
    const oldSlot = dragged.slot;
    if (oldSlot === targetSlot) return;
    itemsRef.current.forEach((it) => {
      if (it.idx === dragged.idx) {
        it.slot = targetSlot;
      } else if (oldSlot < targetSlot && it.slot > oldSlot && it.slot <= targetSlot) {
        it.slot -= 1;
      } else if (oldSlot > targetSlot && it.slot >= targetSlot && it.slot < oldSlot) {
        it.slot += 1;
      }
    });
  }, []);

  // Main physics loop paused by IntersectionObserver
  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Snap items to initial pose
    itemsRef.current.forEach((it) => {
      const p = pose(it, isPortrait);
      it.x.x = it.x.to = p.x;
      it.y.x = it.y.to = p.y;
      it.r.x = it.r.to = p.r;
      paint(it, isPortrait);
    });

    let last = performance.now();
    let isDisposed = false;

    const startLoop = () => {
      if (isDisposed || rafRef.current !== null || !inViewRef.current || modal) {
        return;
      }
      last = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const loop = (now: number) => {
      rafRef.current = null;
      if (isDisposed || !inViewRef.current || modal) {
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - last) * 0.001));
      last = now;

      const idleMs = Date.now() - lastInteractionRef.current;
      const doWave = !reducedMotion && idleMs > 3500 && !draggingRef.current;

      if (isPortrait) {
        stepSpring(railPosRef.current, dt);
        const u = getU();
        const printW = 172 * u;
        const gap = 18 * u;
        const approxIdx = Math.max(
          0,
          Math.min(
            PHOTO_POCKET_DATA.prints.length - 1,
            Math.round(railPosRef.current.x / Math.max(1, printW + gap))
          )
        );
        if (approxIdx !== activeRailIdxRef.current) {
          activeRailIdxRef.current = approxIdx;
          setActiveRailIdx(approxIdx);
        }
      }

      itemsRef.current.forEach((it) => {
        const p = pose(it, isPortrait);
        const isDraggingThis = draggingRef.current?.idx === it.idx;
        if (!isDraggingThis) {
          it.x.to = p.x;
          it.y.to = p.y;
          it.r.to = p.r;
          it.s.to = hoveredIdxRef.current === it.idx ? 1.03 : 1;
        }

        if (doWave) {
          it.wave = Math.sin(now * 0.002 + it.slot * 0.9) * 5;
        } else {
          it.wave *= 0.9;
        }

        stepSpring(it.x, dt);
        stepSpring(it.y, dt);
        stepSpring(it.r, dt);
        stepSpring(it.s, dt);
        stepSpring(it.lean, dt);
        stepSpring(it.rl, dt);
        paint(it, isPortrait);
      });

      rafRef.current = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        inViewRef.current = visible;
        if (visible && !modal) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(section);

    startLoop();

    return () => {
      isDisposed = true;
      io.disconnect();
      stopLoop();
    };
  }, [isPortrait, modal, paint, pose, reducedMotion]);

  const openPrint = React.useCallback((it: PrintItemState) => {
    const el = it.el ?? printRefs.current[it.idx];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setHiddenIdx(it.idx);
    setModal({
      idx: it.idx,
      from: {
        x: rect.left,
        y: rect.top,
        w: rect.width,
        h: rect.height,
        r: SLOTS[it.slot % SLOTS.length].a,
      },
    });
  }, []);

  // Pointer handlers on .catch overlay
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    lastInteractionRef.current = Date.now();
    if (isPortrait) {
      const rd = railDragRef.current;
      if (rd && rd.pointerId === e.pointerId) {
        const dx = e.clientX - rd.startX;
        if (Math.abs(dx) > 6) {
          rd.moved = true;
          if (!railInteracted) {
            setRailInteracted(true);
            setShowRailHint(false);
          }
        }
        const now = performance.now();
        const dt = Math.max(1, now - rd.lastT);
        rd.vel = ((rd.lastX - e.clientX) / dt) * 16;
        rd.lastX = e.clientX;
        rd.lastT = now;
        const next = Math.max(0, Math.min(railMaxRef.current, rd.startPos - dx));
        railPosRef.current.to = next;
        railPosRef.current.x = next;
      }
      return;
    }

    const dg = draggingRef.current;
    if (dg && dg.pointerId === e.pointerId) {
      const dx = e.clientX - dg.startX;
      const dy = e.clientY - dg.startY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dg.moved = true;
      const it = itemsRef.current[dg.idx];
      if (it && dg.moved) {
        const rowRect = rowRef.current?.getBoundingClientRect();
        if (rowRect) {
          it.x.to = it.x.x = e.clientX - rowRect.left - dg.offsetX;
          it.y.to = it.y.x = e.clientY - rowRect.top - dg.offsetY;
          it.r.to = Math.max(-14, Math.min(14, dx * 0.06));
          it.s.to = 1.05;

          const relX = (e.clientX - rowRect.left) / (rowRect.width / 1440);
          let nearest = it.slot;
          let minDist = Infinity;
          SLOTS.forEach((s, sIdx) => {
            const dist = Math.abs(s.x - relX);
            if (dist < minDist) {
              minDist = dist;
              nearest = sIdx;
            }
          });
          if (nearest !== it.slot) reorder(it, nearest);
        }
      }
      return;
    }

    const hitItem = hit(e.clientX, e.clientY);
    raise(hitItem ? hitItem.idx : -1);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    lastInteractionRef.current = Date.now();
    if (isPortrait) {
      railDragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startPos: railPosRef.current.to,
        lastX: e.clientX,
        lastT: performance.now(),
        vel: 0,
        moved: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const hitItem = hit(e.clientX, e.clientY);
    if (!hitItem) return;
    const el = hitItem.el ?? printRefs.current[hitItem.idx];
    const rect = el?.getBoundingClientRect();
    draggingRef.current = {
      idx: hitItem.idx,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      offsetX: rect ? e.clientX - rect.left : 0,
      offsetY: rect ? e.clientY - rect.top : 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    lastInteractionRef.current = Date.now();
    if (isPortrait) {
      const rd = railDragRef.current;
      railDragRef.current = null;
      if (!rd) return;
      if (!rd.moved) {
        const hitItem = hit(e.clientX, e.clientY);
        if (hitItem) openPrint(hitItem);
      } else {
        const momentum = rd.vel * 8;
        railPosRef.current.to = Math.max(
          0,
          Math.min(railMaxRef.current, railPosRef.current.to + momentum)
        );
      }
      return;
    }

    const dg = draggingRef.current;
    draggingRef.current = null;
    if (!dg) return;
    const it = itemsRef.current[dg.idx];
    if (it && !dg.moved) {
      openPrint(it);
    }
  };

  const onPointerLeave = () => {
    if (!draggingRef.current) raise(-1);
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isPortrait) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      const next = Math.max(
        0,
        Math.min(railMaxRef.current, railPosRef.current.to + e.deltaX)
      );
      railPosRef.current.to = next;
      if (!railInteracted) {
        setRailInteracted(true);
        setShowRailHint(false);
      }
    }
  };

  const activeData =
    hoveredIdx >= 0
      ? PHOTO_POCKET_DATA.prints[hoveredIdx]
      : null;

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      className="relative w-full overflow-x-clip border-b border-border bg-background pt-6 sm:pt-10"
      style={
        {
          ["--u" as string]: isPortrait
            ? "min(100vw / 390, 1.55px)"
            : "min(100vw / 1440, max(100svh / 900, 0.62px))",
        } as React.CSSProperties
      }
    >
      <style>{`
        @keyframes pp-develop {
          0% { opacity: 0; filter: grayscale(1) contrast(0.75) brightness(1.15); }
          55% { opacity: 1; filter: sepia(0.45) contrast(0.95) brightness(1.04); }
          100% { opacity: 1; filter: none; }
        }
        .pp-develop {
          animation: pp-develop 1.15s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Top Editorial Header (safe below LiquidGlassNavbar) */}
      <div className="container relative z-10 mx-auto max-w-6xl px-4">
        <div className="grid gap-5 md:grid-cols-12 md:items-end md:gap-8 pb-6 md:pb-8">
          <div className="md:col-span-7">
            <div
              role="heading"
              aria-level={1}
              className="text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              {PHOTO_POCKET_DATA.headline.map((line) => (
                <TextScatter
                  key={line}
                  as="p"
                  text={line}
                  className="block"
                />
              ))}
            </div>
          </div>
          <div className="md:col-span-5">
            <p className="min-h-[4.25rem] whitespace-pre-line text-sm leading-relaxed text-muted-foreground transition-opacity duration-200 sm:text-base">
              {activeData?.description ?? PHOTO_POCKET_DATA.defaultDescription}
            </p>
          </div>
        </div>
      </div>

      {/* Pocket Row (.row clipped only at bottom seam so prints never clip when dragged up) */}
      <div className="relative z-20 w-full h-[300px] sm:h-[340px] md:h-[380px] overflow-x-auto md:overflow-x-visible">
        <div
          ref={rowRef}
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: "inset(-100vh -50vw 0px -50vw)" }}
        >
          {PHOTO_POCKET_DATA.prints.map((print, idx) => (
            <div
              key={print.id}
              ref={(el) => {
                printRefs.current[idx] = el;
              }}
              className="pp-develop absolute top-0 left-0 origin-center rounded-[4px] border border-black/10 p-2 pb-7 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.28)]"
              style={{
                backgroundColor: print.card ? "var(--primary)" : "#fbfaf7",
                color: print.card ? "var(--primary-foreground)" : "#26231f",
                visibility: hiddenIdx === idx ? "hidden" : "visible",
                animationDelay: `${idx * 75}ms`,
              }}
            >
              {print.card ? (
                <div className="flex h-full w-full flex-col justify-between p-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-widest opacity-85">
                    {print.label}
                  </span>
                  <div>
                    <p
                      className="text-xl leading-tight"
                      style={{ fontFamily: "var(--font-hand), cursive" }}
                    >
                      {print.title}
                    </p>
                    <p className="mt-1 text-[11px] opacity-90">
                      {print.sublabel}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full w-full overflow-hidden rounded-[2px] bg-[#e9e5dc]">
                  {print.image && (
                    <img
                      src={print.image}
                      alt={print.title}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              )}
              {!print.card && (
                <span className="mt-1.5 block truncate font-mono text-[9px] text-[#5c564e]">
                  {print.title}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Pointer / Drag Catch Layer */}
        <div
          ref={catchRef}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerLeave}
          onWheel={onWheel}
          className="absolute inset-0 z-40 cursor-pointer touch-pan-y select-none"
          aria-label="Pocket foto interaktif"
        />

        {/* Mobile Rail Progress Dots & Hint Pill */}
        {isPortrait && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2">
            {showRailHint && !railInteracted && (
              <div className="rounded-full border border-border bg-card/90 px-3.5 py-1 text-[11px] font-medium text-foreground shadow-theme backdrop-blur-sm transition-opacity duration-200">
                Geser untuk melihat semua foto
              </div>
            )}
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {PHOTO_POCKET_DATA.prints.map((p, idx) => (
                <span
                  key={p.id}
                  className={`h-1 rounded-full transition-all duration-200 ${
                    idx === activeRailIdx
                      ? "w-5 bg-foreground"
                      : "w-1.5 bg-foreground/25"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Portal Darkroom Modal with Fly Animation + WebGL 1 Lab + 3D Flip */}
      {mounted && modal && (
        <DarkroomFlyModal
          print={PHOTO_POCKET_DATA.prints[modal.idx]}
          from={modal.from}
          reducedMotion={reducedMotion}
          onClosed={() => {
            setHiddenIdx(-1);
            setModal(null);
          }}
        />
      )}
    </section>
  );
}

interface DarkroomFlyModalProps {
  print: PocketPrint;
  from: { x: number; y: number; w: number; h: number; r: number };
  reducedMotion: boolean;
  onClosed: () => void;
}

function DarkroomFlyModal({
  print,
  from,
  reducedMotion,
  onClosed,
}: DarkroomFlyModalProps) {
  const isInstant = Boolean(print.card) || reducedMotion;
  const [flyState, setFlyState] = React.useState<"start" | "open" | "closing">(
    "start"
  );
  const [flipped, setFlipped] = React.useState(false);
  const [developed, setDeveloped] = React.useState(isInstant);
  const [coverage, setCoverage] = React.useState(isInstant ? 1 : 0);

  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const labRef = React.useRef<LabController | null>(null);
  const draggingRef = React.useRef(false);

  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const targetW = Math.min(340, vw - 48);
  const targetH = Math.min(targetW / PRINT_RATIO, vh - 170);
  const home = {
    x: (vw - targetW) / 2,
    y: (vh - targetH) / 2 - 10,
    w: targetW,
    h: targetH,
    r: 0,
  };

  // Start fly-in on next frame
  React.useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setFlyState("open"));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFlyState("closing");
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Call onClosed after fly-back completes
  React.useEffect(() => {
    if (flyState !== "closing") return;
    const t = window.setTimeout(onClosed, reducedMotion ? 20 : 420);
    return () => window.clearTimeout(t);
  }, [flyState, onClosed, reducedMotion]);

  // WebGL 1 chemical developing lab
  React.useEffect(() => {
    if (isInstant || print.card || !print.image) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const lab = createLab(canvas);
    if (!lab) {
      setDeveloped(true);
      setCoverage(1);
      return;
    }
    labRef.current = lab;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      lab.setImage(img);
    };
    img.src = print.image;

    let rafId = 0;
    const loop = (now: number) => {
      lab.render(now);
      if (lab.isFinished()) {
        setDeveloped(true);
        setCoverage(1);
        setFlipped(true);
      } else {
        rafId = requestAnimationFrame(loop);
      }
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      lab.dispose();
      labRef.current = null;
    };
  }, [isInstant, print.card, print.image]);

  const handleRub = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const lab = labRef.current;
    if (!canvas || !lab || developed) return;
    const rect = canvas.getBoundingClientRect();
    const u = (clientX - rect.left) / rect.width;
    const v = (clientY - rect.top) / rect.height;
    lab.rub(u, v);
    const cov = lab.getCoverage();
    setCoverage(cov);
    if (cov > 0.5) {
      lab.autoFinish();
      setDeveloped(true);
    }
  };

  const currentRect = flyState === "open" ? home : from;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={print.title}
      className="fixed inset-0 z-[100]"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Put it back"
        onClick={() => setFlyState("closing")}
        className="absolute inset-0 cursor-default bg-black/80 transition-opacity duration-300"
        style={{ opacity: flyState === "open" ? 1 : 0 }}
      />

      {/* Flying Print */}
      <div
        className="fixed top-0 left-0 will-change-transform"
        style={{
          width: `${currentRect.w}px`,
          height: `${currentRect.h}px`,
          transform: `translate3d(${currentRect.x}px, ${currentRect.y}px, 0) rotate(${currentRect.r}deg)`,
          transition: reducedMotion
            ? "none"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), width 420ms cubic-bezier(0.22, 1, 0.36, 1), height 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          perspective: "1200px",
        }}
      >
        <div
          className="relative h-full w-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* FRONT (.paper) */}
          <div
            onClick={() => {
              if (!developed && !print.card) {
                labRef.current?.autoFinish();
                setDeveloped(true);
                setCoverage(1);
              } else {
                setFlipped(true);
              }
            }}
            className="absolute inset-0 flex flex-col rounded-[6px] border border-black/15 p-3 pb-8 shadow-2xl select-none"
            style={{
              backfaceVisibility: "hidden",
              backgroundColor: print.card ? "var(--primary)" : "#fbfaf7",
              color: print.card ? "var(--primary-foreground)" : "#26231f",
            }}
          >
            {print.card ? (
              <div className="flex h-full flex-col justify-between p-4">
                <span className="font-mono text-xs uppercase tracking-widest opacity-70">
                  {print.label}
                </span>
                <div className="space-y-3">
                  <h3
                    className="text-4xl leading-tight"
                    style={{ fontFamily: "var(--font-hand), cursive" }}
                  >
                    {print.title}
                  </h3>
                  <p className="text-sm leading-relaxed opacity-85">
                    {print.description}
                  </p>
                </div>
                <span className="font-mono text-[11px] opacity-65">
                  Klik untuk membalik kartu
                </span>
              </div>
            ) : (
              <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-[#e9e5dc]">
                {isInstant ? (
                  print.image && (
                    <img
                      src={print.image}
                      alt={print.title}
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={520}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      draggingRef.current = true;
                      handleRub(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (flyState !== "open") return;
                      e.stopPropagation();
                      handleRub(e.clientX, e.clientY);
                    }}
                    onPointerUp={() => {
                      draggingRef.current = false;
                    }}
                    onPointerCancel={() => {
                      draggingRef.current = false;
                    }}
                    onPointerLeave={() => {
                      draggingRef.current = false;
                    }}
                    className="block h-full w-full cursor-crosshair touch-none"
                  />
                )}
              </div>
            )}

            {!print.card && (
              <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-mono text-[#5c564e]">
                <span className="truncate">{print.title}</span>
                <span className="shrink-0">
                  {developed
                    ? "Klik untuk flip"
                    : `Arahkan kursor · ${Math.round(coverage * 100)}%`}
                </span>
              </div>
            )}
          </div>

          {/* BACK (.back) */}
          <div
            onClick={() => setFlipped(false)}
            className="absolute inset-0 flex cursor-pointer flex-col justify-between rounded-[6px] border border-black/15 p-6 shadow-2xl"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              backgroundColor: "#f4f0e6",
              color: "#26231f",
            }}
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-3 font-mono text-[10px] uppercase tracking-widest text-[#6b655c]">
              <span>{print.title}</span>
              <span>Archive</span>
            </div>

            <div
              className="space-y-3 text-2xl leading-snug"
              style={{ fontFamily: "var(--font-hand), cursive" }}
            >
              {print.note.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-black/10 pt-3">
              <span
                className="text-xl"
                style={{ fontFamily: "var(--font-hand), cursive" }}
              >
                {print.sign}
              </span>
              <span className="font-mono text-[10px] text-[#6b655c]">
                Klik kembali
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Put it back Button */}
      <div
        className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-1/2 z-[105] -translate-x-1/2 transition-opacity duration-300"
        style={{ opacity: flyState === "open" ? 1 : 0 }}
      >
        <button
          type="button"
          onClick={() => setFlyState("closing")}
          className="min-h-[40px] rounded-full bg-[#fbfaf7] px-6 py-2 text-xs font-semibold text-[#26231f] shadow-lg transition-all duration-150 hover:opacity-90 active:scale-[0.97] cursor-pointer"
        >
          Put it back
        </button>
      </div>
    </div>,
    document.body
  );
}
