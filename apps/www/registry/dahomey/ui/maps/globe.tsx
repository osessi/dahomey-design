"use client";

import { geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import * as React from "react";
import { cn } from "@/lib/utils";
import { decodeMap, isVisibleOnGlobe, MAP_ACCENT, MAP_BORDER, MAP_LAND, MAP_SPHERE, type MapData } from "./map-core";

/*
 * A globe that turns on its own, slowly, and spins when dragged (with a
 * little inertia). The arrows turn it from the keyboard; a button pauses it.
 * With reduced motion it stays still until dragged. It only animates while
 * on screen and while the page is visible. Drawn in SVG, updated in place
 * each frame: no React render per frame.
 */

export type GlobeMarker = { name: string; lon: number; lat: number };

export type GlobeProps = {
  /** A world map (or any map: its regions are the land). */
  data: MapData;
  /** Region ids filled with the accent. */
  highlight?: string[];
  markers?: GlobeMarker[];
  /** Longitude and latitude to face first. */
  center?: [number, number];
  /** Degrees per second; 0 to start still. */
  speed?: number;
  /** Accessible name. */
  label?: string;
  className?: string;
};

const S = 500;

export function Globe({ data, highlight = [], markers = [], center = [0, 12], speed = 6, label, className }: GlobeProps) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const landRef = React.useRef<SVGPathElement>(null);
  const hiRef = React.useRef<SVGPathElement>(null);
  const bordersRef = React.useRef<SVGPathElement>(null);
  const gridRef = React.useRef<SVGPathElement>(null);
  const markerRefs = React.useRef<(SVGGElement | null)[]>([]);
  const rotation = React.useRef<[number, number]>([-center[0], -center[1]]);
  const velocity = React.useRef<[number, number]>([0, 0]);
  const [playing, setPlaying] = React.useState(speed > 0);
  const [reduced, setReduced] = React.useState(false);
  const [visible, setVisible] = React.useState(true);
  const dragging = React.useRef<{ x: number; y: number; t: number } | null>(null);
  const id = React.useId();

  const geo = React.useMemo(() => {
    const { regions, borders } = decodeMap(data);
    const set = new Set(highlight);
    const fc = (features: Feature<Geometry>[]): FeatureCollection<Geometry> => ({ type: "FeatureCollection", features });
    return { land: fc(regions.filter((r) => !set.has(r.id))), hi: fc(regions.filter((r) => set.has(r.id))), borders, names: regions.filter((r) => set.has(r.id)).map((r) => r.properties.name) };
  }, [data, highlight]);

  const projection = React.useMemo(() => geoOrthographic().scale(S / 2 - 6).translate([S / 2, S / 2]).clipAngle(90).precision(0.6), []);
  const graticule = React.useMemo(() => geoGraticule10(), []);

  const draw = React.useCallback(() => {
    const [l, p] = rotation.current;
    projection.rotate([l, p, 0]);
    const path = geoPath(projection).digits(1);
    landRef.current?.setAttribute("d", path(geo.land) ?? "");
    hiRef.current?.setAttribute("d", path(geo.hi) ?? "");
    bordersRef.current?.setAttribute("d", path(geo.borders) ?? "");
    gridRef.current?.setAttribute("d", path(graticule) ?? "");
    markers.forEach((m, i) => {
      const el = markerRefs.current[i];
      if (!el) return;
      const on = isVisibleOnGlobe([m.lon, m.lat], [l, p]);
      const xy = projection([m.lon, m.lat]);
      el.setAttribute("visibility", on && xy ? "visible" : "hidden");
      if (xy) el.setAttribute("transform", `translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)})`);
    });
  }, [geo, graticule, markers, projection]);

  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  React.useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)));
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  React.useEffect(() => {
    draw();
    const spinning = playing && !reduced && visible && speed > 0;
    if (!spinning && !visible) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragging.current) {
        const [vx, vy] = velocity.current;
        const coasting = !reduced && (Math.abs(vx) > 0.5 || Math.abs(vy) > 0.5);
        if (coasting) {
          rotation.current = [rotation.current[0] + vx * dt, Math.max(-80, Math.min(80, rotation.current[1] + vy * dt))];
          const decay = Math.exp(-dt * 2.2);
          velocity.current = [vx * decay, vy * decay];
          draw();
        } else if (spinning) {
          rotation.current = [rotation.current[0] + speed * dt, rotation.current[1]];
          draw();
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [draw, playing, reduced, visible, speed]);

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragging.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    velocity.current = [0, 0];
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragging.current;
    if (!d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const k = 180 / (Math.PI * (rect.width / 2)); // degrees per pixel at the centre
    const dx = (e.clientX - d.x) * k;
    const dy = (e.clientY - d.y) * k;
    const now = performance.now();
    const dt = Math.max(1, now - d.t) / 1000;
    rotation.current = [rotation.current[0] + dx, Math.max(-80, Math.min(80, rotation.current[1] - dy))];
    velocity.current = [dx / dt, -dy / dt];
    dragging.current = { x: e.clientX, y: e.clientY, t: now };
    draw();
  };
  const onPointerUp = () => {
    if (dragging.current && performance.now() - dragging.current.t > 80) velocity.current = [0, 0];
    dragging.current = null;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 30 : 10;
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    rotation.current = [rotation.current[0] + m[0], Math.max(-80, Math.min(80, rotation.current[1] + m[1]))];
    draw();
  };

  const auto = playing && !reduced && speed > 0;
  return (
    <div data-slot="globe" className={cn("relative grid content-start gap-3", className)}>
      <div className="relative mx-auto w-full max-w-[520px]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${S} ${S}`}
          role="img"
          tabIndex={0}
          aria-label={label ?? `Globe${geo.names.length ? ` : ${geo.names.join(", ")} en évidence` : ""}`}
          aria-describedby={`${id}-help`}
          aria-roledescription="globe"
          className="block h-auto w-full cursor-grab touch-none rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        >
          <circle cx={S / 2} cy={S / 2} r={S / 2 - 6} fill={MAP_SPHERE} />
          <path ref={gridRef} fill="none" stroke="var(--foreground)" strokeOpacity={0.07} strokeWidth={0.75} />
          <path ref={landRef} fill={MAP_LAND} />
          <path ref={hiRef} fill={MAP_ACCENT} />
          <path ref={bordersRef} fill="none" stroke={MAP_BORDER} strokeWidth={0.7} strokeLinejoin="round" />
          {markers.map((m, i) => (
            <g
              key={`${m.name}-${i}`}
              ref={(el) => {
                markerRefs.current[i] = el;
              }}
              visibility="hidden"
            >
              <circle r={5} fill={MAP_BORDER} stroke={MAP_ACCENT} strokeWidth={2} />
              <circle r={2} fill={MAP_ACCENT} />
            </g>
          ))}
          <circle cx={S / 2} cy={S / 2} r={S / 2 - 6} fill="none" stroke="var(--foreground)" strokeOpacity={0.12} strokeWidth={1} />
        </svg>
        {speed > 0 && !reduced && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={!playing}
            className="absolute right-1 bottom-1 flex h-8 items-center gap-1.5 rounded-md bg-popover px-2.5 text-xs text-popover-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
              {auto ? <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" /> : <path d="M5 3.2v9.6L12.8 8z" />}
            </svg>
            {auto ? "Pause" : "Tourner"}
          </button>
        )}
      </div>
      <p id={`${id}-help`} className="sr-only">
        Faire glisser pour tourner le globe. Au clavier, les flèches le tournent, Maj pour aller plus vite.
      </p>
      {(geo.names.length > 0 || markers.length > 0) && (
        <details className="group rounded-lg bg-surface-1 text-sm">
          <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-[13px] text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 transition-transform group-open:rotate-90 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 4 4 4-4 4" />
            </svg>
            Voir sous forme de liste
          </summary>
          <div className="grid gap-2 px-3 pb-3 text-[13px]">
            {geo.names.length > 0 && <p>En évidence : {geo.names.join(", ")}.</p>}
            {markers.length > 0 && (
              <ul className="grid gap-0.5">
                {markers.map((m, i) => (
                  <li key={`${m.name}-${i}`}>
                    {m.name} <span className="font-mono text-[11px] text-muted-foreground">{formatCoord(m.lat, "N", "S")}, {formatCoord(m.lon, "E", "O")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>
      )}
    </div>
  );
}

const formatCoord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2).replace(".", ",")}° ${v >= 0 ? pos : neg}`;
