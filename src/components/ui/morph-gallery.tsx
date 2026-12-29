"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface MorphGalleryItem {
  id: string;
  src: string;
  title: string;
  camera?: string;
  location?: string;
  type?: string;
}

export interface MorphGalleryProps {
  items: MorphGalleryItem[];
  tint?: string;
  className?: string;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

interface MorphController {
  open: (index: number, fromRect: DOMRect) => void;
  close: (toRect: DOMRect | null) => void;
  setImage: (index: number) => void;
  dispose: () => void;
}

function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [0, 0, 0];
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function createMorph(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  tintHex: string,
  onClosed: () => void
): MorphController | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
  });
  if (!gl) return null;

  const vsSource = `#version 300 es
    precision highp float;
    in vec2 a_pos;
    in vec2 a_uv;
    uniform vec4 u_fromRect; // x, y, w, h in NDC-like pixel space
    uniform vec4 u_toRect;
    uniform vec2 u_res;
    uniform float u_progress;
    out vec2 v_uv;

    float easeInOutCubic(float t) {
      return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    }

    void main() {
      v_uv = a_uv;
      float cornerDelay = (a_uv.x * 0.12 + (1.0 - a_uv.y) * 0.12);
      float localT = clamp((u_progress - cornerDelay * 0.5) / (1.0 - 0.12), 0.0, 1.0);
      float e = easeInOutCubic(localT);

      vec2 fromPx = u_fromRect.xy + a_uv * u_fromRect.zw;
      vec2 toPx = u_toRect.xy + a_uv * u_toRect.zw;
      vec2 p = mix(fromPx, toPx, e);

      // Convert pixel coords (top-left origin) to NDC
      vec2 ndc = (p / u_res) * 2.0 - 1.0;
      ndc.y = -ndc.y;
      gl_Position = vec4(ndc, 0.0, 1.0);
    }
  `;

  const fsSource = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    uniform sampler2D u_tex;
    uniform float u_colorMix;
    uniform vec3 u_tint;
    uniform float u_alpha;
    out vec4 outColor;

    void main() {
      vec4 tex = texture(u_tex, v_uv);
      float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
      vec3 duo = mix(u_tint, vec3(0.96, 0.96, 0.96), luma);
      vec3 col = mix(duo, tex.rgb, u_colorMix);
      outColor = vec4(col, u_alpha);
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

  // Subdivided plane (12x12) so corners curve/arrive on slightly different beats
  const seg = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let y = 0; y <= seg; y++) {
    for (let x = 0; x <= seg; x++) {
      const u = x / seg;
      const v = y / seg;
      positions.push(u * 2 - 1, v * 2 - 1);
      uvs.push(u, v);
    }
  }
  for (let y = 0; y < seg; y++) {
    for (let x = 0; x < seg; x++) {
      const a = y * (seg + 1) + x;
      const b = a + 1;
      const c = a + seg + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
  const uvLoc = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(uvLoc);
  gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  const textures: (WebGLTexture | null)[] = images.map((img) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (img.complete && img.naturalWidth > 0) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    }
    return tex;
  });

  const uFrom = gl.getUniformLocation(program, "u_fromRect");
  const uTo = gl.getUniformLocation(program, "u_toRect");
  const uRes = gl.getUniformLocation(program, "u_res");
  const uProg = gl.getUniformLocation(program, "u_progress");
  const uColorMix = gl.getUniformLocation(program, "u_colorMix");
  const uTint = gl.getUniformLocation(program, "u_tint");
  const uAlpha = gl.getUniformLocation(program, "u_alpha");
  const tintVec = hexToVec3(tintHex);

  let rafId = 0;
  let activeTexIdx = 0;
  let fromRect = { x: 0, y: 0, w: 100, h: 100 };
  let toRect = { x: 0, y: 0, w: 100, h: 100 };
  let progress = 0;
  let target = 0;
  let animating = false;
  let closing = false;
  let startTime = 0;
  const duration = 520;

  const computeTargetRect = (img: HTMLImageElement | undefined) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const padX = vw < 640 ? 24 : 80;
    const padY = vw < 640 ? 110 : 96;
    const maxW = Math.max(120, vw - padX * 2);
    const maxH = Math.max(120, vh - padY * 2);
    const aspect =
      img && img.naturalWidth > 0 && img.naturalHeight > 0
        ? img.naturalWidth / img.naturalHeight
        : 4 / 3;
    let w = maxW;
    let h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
    return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  };

  const draw = () => {
    const isMobile =
      window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (canvas.width !== Math.floor(vw * dpr) || canvas.height !== Math.floor(vh * dpr)) {
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.bindVertexArray(vao);
    gl.useProgram(program);

    const tex = textures[activeTexIdx];
    const img = images[activeTexIdx];
    if (tex && img && img.complete && img.naturalWidth > 0) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    }

    gl.uniform4f(uFrom, fromRect.x, fromRect.y, fromRect.w, fromRect.h);
    gl.uniform4f(uTo, toRect.x, toRect.y, toRect.w, toRect.h);
    gl.uniform2f(uRes, vw, vh);
    gl.uniform1f(uProg, progress);
    gl.uniform1f(uColorMix, progress);
    gl.uniform3f(uTint, tintVec[0], tintVec[1], tintVec[2]);
    gl.uniform1f(uAlpha, 1);

    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };

  const tick = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    progress = target === 1 ? t : 1 - t;
    draw();

    if (t < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      animating = false;
      if (closing) {
        closing = false;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        onClosed();
      }
    }
  };

  const startAnim = (nextTarget: number) => {
    if (animating) cancelAnimationFrame(rafId);
    target = nextTarget;
    animating = true;
    startTime = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  return {
    open(index: number, rect: DOMRect) {
      activeTexIdx = index;
      const img = images[index];
      const tex = textures[index];
      if (tex && img && img.complete && img.naturalWidth > 0) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      }
      fromRect = { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
      toRect = computeTargetRect(img);
      closing = false;
      startAnim(1);
    },
    setImage(index: number) {
      activeTexIdx = index;
      const img = images[index];
      const tex = textures[index];
      if (tex && img && img.complete && img.naturalWidth > 0) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      }
      toRect = computeTargetRect(img);
      progress = 1;
      draw();
    },
    close(rect: DOMRect | null) {
      if (rect) {
        fromRect = { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
      }
      closing = true;
      startAnim(0);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      textures.forEach((t) => t && gl.deleteTexture(t));
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

export function MorphGallery({
  items,
  tint = "#000000",
  className,
  hasMore = false,
  onLoadMore,
}: MorphGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [isWebGLReady, setIsWebGLReady] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const imgRefs = React.useRef<HTMLImageElement[]>([]);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const controllerRef = React.useRef<MorphController | null>(null);
  const touchStartXRef = React.useRef<number | null>(null);
  const activeIndexRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMounted(true);
      setReducedMotion(mq.matches);
    };
    const raf = requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);

  React.useEffect(() => {
    if (!mounted || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imgs = imgRefs.current.filter(Boolean);
    const ctrl = createMorph(canvas, imgs, tint, () => {
      setActiveIndex(null);
    });
    if (ctrl) {
      controllerRef.current = ctrl;
      setIsWebGLReady(true);
      const currIdx = activeIndexRef.current;
      if (currIdx !== null) {
        const targetImg = imgs[currIdx];
        if (targetImg && !targetImg.complete) {
          targetImg.addEventListener(
            "load",
            () => {
              if (controllerRef.current === ctrl && activeIndexRef.current === currIdx) {
                ctrl.setImage(currIdx);
              }
            },
            { once: true }
          );
        } else {
          ctrl.setImage(currIdx);
        }
      }
    }

    return () => {
      ctrl?.dispose();
      controllerRef.current = null;
      setIsWebGLReady(false);
    };
  }, [mounted, reducedMotion, tint, items.length]);

  const closeModal = React.useCallback(() => {
    if (activeIndex === null) return;
    if (controllerRef.current && isWebGLReady && !reducedMotion) {
      const rect = itemRefs.current[activeIndex]?.getBoundingClientRect() ?? null;
      controllerRef.current.close(rect);
    } else {
      setActiveIndex(null);
    }
  }, [activeIndex, isWebGLReady, reducedMotion]);

  const goPrev = React.useCallback(() => {
    if (activeIndex === null) return;
    const next = (activeIndex - 1 + items.length) % items.length;
    setActiveIndex(next);
    controllerRef.current?.setImage(next);
  }, [activeIndex, items.length]);

  const goNext = React.useCallback(() => {
    if (activeIndex === null) return;
    if (activeIndex === items.length - 1 && hasMore && onLoadMore) {
      const nextIndex = activeIndex + 1;
      onLoadMore();
      setActiveIndex(nextIndex);
      return;
    }
    const next = (activeIndex + 1) % items.length;
    setActiveIndex(next);
    controllerRef.current?.setImage(next);
  }, [activeIndex, items.length, hasMore, onLoadMore]);

  // Lock body scroll & keyboard navigation
  React.useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, closeModal, goNext, goPrev]);

  const handleOpen = (index: number) => {
    const rect = itemRefs.current[index]?.getBoundingClientRect();
    setActiveIndex(index);
    if (controllerRef.current && isWebGLReady && !reducedMotion && rect) {
      controllerRef.current.open(index, rect);
    }
  };

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className={cn("relative", className)}>
      {/* Duotone-to-Color Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
        {items.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => handleOpen(idx)}
            className="group relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius)] border border-border bg-muted text-left shadow-theme focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            aria-label={`Buka foto ${item.title}`}
          >
            <img
              ref={(el) => {
                if (el) imgRefs.current[idx] = el;
              }}
              src={item.src}
              alt={item.title}
              crossOrigin="anonymous"
              className="h-full w-full object-cover grayscale contrast-105 transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <p className="truncate text-xs font-semibold text-foreground">
                {item.title}
              </p>
              {(item.location || item.camera) && (
                <p className="truncate font-mono text-[10px] text-muted-foreground">
                  {[item.camera, item.location].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Portal Overlay (WebGL 2 Canvas + Fallback Lightbox + Controls) */}
      {mounted &&
        createPortal(
          <>
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={cn(
                "pointer-events-none fixed inset-0 z-[95] h-full w-full transition-opacity duration-200",
                activeIndex !== null && isWebGLReady && !reducedMotion
                  ? "opacity-100"
                  : "opacity-0"
              )}
            />

            {activeItem && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={activeItem.title}
                className="fixed inset-0 z-[90] flex flex-col items-center justify-center p-4 sm:p-8"
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = touchStartXRef.current;
                  const endX = e.changedTouches[0]?.clientX ?? null;
                  if (startX !== null && endX !== null) {
                    const diff = startX - endX;
                    if (Math.abs(diff) > 48) {
                      if (diff > 0) goNext();
                      else goPrev();
                    }
                  }
                  touchStartXRef.current = null;
                }}
              >
                {/* Backdrop */}
                <button
                  type="button"
                  aria-label="Tutup lightbox"
                  onClick={closeModal}
                  className="absolute inset-0 cursor-default bg-background/90 backdrop-blur-md"
                />

                {/* Fallback standard image if WebGL 2 unavailable or reduced motion */}
                {(!isWebGLReady || reducedMotion) && (
                  <img
                    src={activeItem.src}
                    alt={activeItem.title}
                    className="relative z-[96] max-h-[75vh] max-w-full rounded-[var(--radius)] border border-border object-contain shadow-theme"
                  />
                )}

                {/* Top Close Bar */}
                <div className="fixed top-4 right-4 z-[100] flex items-center gap-2">
                  <span className="rounded-full border border-border bg-background/90 px-3 py-1.5 font-mono text-xs text-foreground backdrop-blur-sm">
                    {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-theme transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {/* Bottom Controls & Caption */}
                <div className="fixed inset-x-0 bottom-5 z-[100] mx-auto flex max-w-xl items-center justify-between gap-3 px-4">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="rounded-full border border-border bg-background/90 px-4 py-2 text-xs font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-muted cursor-pointer"
                  >
                    Prev
                  </button>

                  <div className="min-w-0 text-center">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {activeItem.title}
                    </p>
                    {(activeItem.camera || activeItem.location) && (
                      <p className="truncate font-mono text-[10px] text-muted-foreground">
                        {[activeItem.camera, activeItem.location]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={goNext}
                    className="rounded-full border border-border bg-background/90 px-4 py-2 text-xs font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-muted cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
}
