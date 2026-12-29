"use client";

import * as React from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { cn } from "@/lib/utils";

export interface GlobeWireframeProps {
  className?: string;
  variant?: "wireframe" | "wireframesolid";
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  strokeWidth?: number;
  graticuleOpacity?: number;
}

const WORLD_ATLAS_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export function GlobeWireframe({
  className,
  variant = "wireframesolid",
  autoRotate = true,
  autoRotateSpeed = 0.45,
  strokeWidth = 0.6,
  graticuleOpacity = 0.12,
}: GlobeWireframeProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const svgEl = svgRef.current;
    if (!container || !svgEl) return;

    let isDisposed = false;
    let inView = true;
    let isDragging = false;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldAutoRotate = autoRotate && !prefersReducedMotion;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const graticule = d3.geoGraticule10();
    const sphere: d3.GeoPermissibleObjects = { type: "Sphere" };
    const projection = d3
      .geoOrthographic()
      .clipAngle(90)
      .rotate([-107, 6, 0]);
    const path = d3.geoPath(projection);

    const globeGroup = svg.append("g");

    const spherePath = globeGroup
      .append("path")
      .datum(sphere)
      .attr("fill", variant === "wireframesolid" ? "currentColor" : "none")
      .attr("fill-opacity", variant === "wireframesolid" ? 0.04 : 0)
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", 0.35)
      .attr("stroke-width", strokeWidth);

    const graticulePath = globeGroup
      .append("path")
      .datum(graticule)
      .attr("fill", "none")
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", graticuleOpacity)
      .attr("stroke-width", Math.max(0.35, strokeWidth * 0.75));

    const countriesGroup = globeGroup.append("g");
    let countriesSelection: d3.Selection<
      SVGPathElement,
      GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>,
      SVGGElement,
      unknown
    > | null = null;

    const renderPaths = () => {
      spherePath.attr("d", path);
      graticulePath.attr("d", path);
      if (countriesSelection) {
        countriesSelection.attr("d", path);
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(120, rect.width || 320);
      const height = Math.max(120, rect.height || 208);
      const radius = Math.min(width, height) * 0.92;

      svg.attr("viewBox", `0 0 ${width} ${height}`);
      projection.scale(radius).translate([width / 2, height * 0.98]);
      renderPaths();
    };

    resize();

    const resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(container);

    // Drag interaction
    let startRotate: [number, number, number] = [-107, 6, 0];
    let startPointer: [number, number] = [0, 0];

    const drag = d3
      .drag<SVGSVGElement, unknown>()
      .on("start", (event) => {
        isDragging = true;
        startRotate = projection.rotate();
        startPointer = [event.x, event.y];
      })
      .on("drag", (event) => {
        const dx = event.x - startPointer[0];
        const dy = event.y - startPointer[1];
        const sensitivity = 0.25;
        projection.rotate([
          startRotate[0] + dx * sensitivity,
          Math.max(-60, Math.min(60, startRotate[1] - dy * sensitivity)),
          startRotate[2],
        ]);
        renderPaths();
      })
      .on("end", () => {
        isDragging = false;
      });

    svg.call(drag);

    // Fetch world atlas countries topology
    fetch(WORLD_ATLAS_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((world: Topology<{ countries: GeometryCollection }> | null) => {
        if (isDisposed || !world?.objects?.countries) return;
        const geo = feature(world, world.objects.countries);
        const features = geo.features as GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>[];

        countriesSelection = countriesGroup
          .selectAll<SVGPathElement, GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>>("path")
          .data(features)
          .join("path")
          .attr("fill", variant === "wireframesolid" ? "currentColor" : "none")
          .attr("fill-opacity", variant === "wireframesolid" ? 0.08 : 0)
          .attr("stroke", "currentColor")
          .attr("stroke-opacity", 0.55)
          .attr("stroke-width", strokeWidth);

        renderPaths();
      })
      .catch(() => {
        // Keep graticule wireframe even if CDN fetch fails
      });

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const isMobile =
      typeof window !== "undefined" &&
      (window.innerWidth < 768 ||
        window.matchMedia("(pointer: coarse)").matches);
    const minFrameMs = isMobile ? 55 : 0; // ~18 FPS on mobile, native on desktop

    const tick = (now: number) => {
      rafId = null;
      if (isDisposed || !inView || !shouldAutoRotate) return;

      const elapsedMs = now - lastTime;
      if (elapsedMs >= minFrameMs) {
        const dt = Math.min(0.08, Math.max(0, elapsedMs * 0.001));
        lastTime = now;

        if (!isDragging) {
          const [lon, lat, roll] = projection.rotate();
          projection.rotate([lon + autoRotateSpeed * dt * 20, lat, roll]);
          renderPaths();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isDisposed || !inView || !shouldAutoRotate || rafId !== null) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      resizeObserver.disconnect();
      io.disconnect();
      svg.on(".drag", null);
      svg.selectAll("*").remove();
    };
  }, [autoRotate, autoRotateSpeed, graticuleOpacity, strokeWidth, variant]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full h-full select-none text-foreground/60 cursor-grab active:cursor-grabbing",
        className
      )}
    >
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="block w-full h-full overflow-visible"
      />
    </div>
  );
}
