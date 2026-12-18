"use client";

import { geoPath, type GeoProjection } from "d3-geo";
import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import {
  decodeMap,
  fittedProjection,
  labelPoint,
  MAP_ACCENT,
  MAP_BORDER,
  MAP_CONTEXT,
  MAP_LAND,
  MAP_SPHERE,
  naturalAspect,
  type MapData,
  type MapProjection,
  type RegionFeature,
} from "./map-core";

/*
 * The base map: regions projected from TopoJSON, neighbouring land as context,
 * pan and zoom (drag, Ctrl or ⌘ + wheel, pinch, double click, buttons and
 * keys), keyboard focus that moves from region to region with the arrows, a
 * hover state shared with the tooltip, and a list of the regions as an
 * alternative to the drawing. Other map components (choropleth, markers,
 * bubbles, flows, selection) are layers and modes of this one.
 *
 * Colours come from the theme, as flat fills: --map-land, --map-context,
 * --map-border and --map-accent can be set on any parent to restyle a map.
 */

const W = 1000;

export type MapHover = {
  /** Region id, or the id of a marker, bubble or flow. */
  key: string;
  title: string;
  detail?: string;
  region?: RegionFeature;
  /** Position in the map's own units (0..1000 across), zoom applied. */
  x: number;
  y: number;
  /** Where it comes from: the pointer, or the keyboard focus (anchored, no pointer). */
  source: "pointer" | "focus";
};

export type MapContextValue = {
  data: MapData;
  width: number;
  height: number;
  /** Map units per CSS pixel: 1 when the map is drawn 1000 px wide. */
  unit: number;
  projection: GeoProjection;
  /** Current zoom: scale and translation, in map units. */
  view: { k: number; x: number; y: number };
  /** A longitude/latitude to map units, zoom applied; null when hidden (back of the globe). */
  project: (point: [number, number]) => [number, number] | null;
  hover: MapHover | null;
  setHover: (hover: MapHover | null) => void;
  /** Zooms so the map-unit box [[x0, y0], [x1, y1]] (unzoomed) fills the frame. */
  zoomToBox: (box: [[number, number], [number, number]]) => void;
  /** The HTML layer over the map, for tooltips. */
  overlay: HTMLDivElement | null;
  /** Boxes of the region names drawn, in map units, for layers that place labels. */
  labelBoxes: [number, number, number, number][];
  reducedMotion: boolean;
};

const MapContext = React.createContext<MapContextValue | null>(null);

/** The map a layer is drawn in. Throws outside a <Map>. */
export function useMap(): MapContextValue {
  const ctx = React.useContext(MapContext);
  if (!ctx) throw new Error("useMap must be used inside <Map>");
  return ctx;
}

export type RegionMode = "none" | "focus" | "button" | "select";

export type MapProps = {
  data: MapData;
  projection?: MapProjection;
  /** Height / width. Defaults to the map's own proportions, kept between 0.42 and 1.6. */
  aspect?: number;
  /** Accessible name of the map. Defaults to the map's name. */
  label?: string;
  /** Space around the map inside its frame, in map units (1000 across). */
  padding?: number;
  /** Pan and zoom. On by default. */
  zoomable?: boolean;
  maxZoom?: number;
  /** Zoom buttons in the corner. On when zoomable. */
  controls?: boolean;
  /** Draw neighbouring land. On by default. */
  context?: boolean;
  /** Region names on the map, where they fit. */
  labels?: boolean;
  /** Fill of a region; undefined keeps the land colour. */
  regionFill?: (region: RegionFeature) => string | undefined;
  /** Accessible label of a region. Defaults to its name. */
  regionLabel?: (region: RegionFeature) => string;
  /** Line under the region name in the tooltip. */
  regionDetail?: (region: RegionFeature) => string | undefined;
  /** How regions take part: not at all (a picture), focus only (default), buttons, or options of a multi-select. */
  regionMode?: RegionMode;
  /** Selected region ids (select mode), drawn in the accent. */
  selected?: ReadonlySet<string>;
  /** Regions to bring forward (the others are dimmed), e.g. a legend class. */
  emphasis?: ReadonlySet<string> | null;
  onRegionClick?: (region: RegionFeature) => void;
  onHoverChange?: (hover: MapHover | null) => void;
  /** Content of the list alternative under the map; false for none. Defaults to the region names. */
  list?: React.ReactNode | false;
  /** Title of the list alternative. */
  listTitle?: string;
  /** Content between the map and its list, e.g. a legend. */
  footer?: React.ReactNode;
  /** Layers drawn over the regions, in map units (markers, bubbles, flows, tooltip). */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};


function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

type View = { k: number; x: number; y: number };
const IDENTITY: View = { k: 1, x: 0, y: 0 };

function clampView(v: View, height: number, maxZoom: number): View {
  const k = Math.min(maxZoom, Math.max(1, v.k));
  return { k, x: Math.min(0, Math.max(W - W * k, v.x)), y: Math.min(0, Math.max(height - height * k, v.y)) };
}

/** The region whose label point lies nearest in the arrow's direction. */
function nextInDirection(points: { id: string; x: number; y: number }[], from: string, dx: number, dy: number): string | null {
  const a = points.find((p) => p.id === from);
  if (!a) return points[0]?.id ?? null;
  let best: string | null = null;
  let score = Infinity;
  for (const p of points) {
    if (p.id === from) continue;
    const vx = p.x - a.x;
    const vy = p.y - a.y;
    const along = vx * dx + vy * dy;
    if (along <= 0) continue;
    const across = Math.abs(vx * dy - vy * dx);
    const s = along + across * 2.5;
    if (s < score) [score, best] = [s, p.id];
  }
  return best;
}

function MapRoot({
  data,
  projection: kind = "equal-earth",
  aspect,
  label,
  padding = 14,
  zoomable = true,
  maxZoom = 8,
  controls,
  context = true,
  labels = false,
  regionFill,
  regionLabel,
  regionDetail,
  regionMode = "focus",
  selected,
  emphasis,
  onRegionClick,
  onHoverChange,
  list,
  listTitle,
  footer,
  children,
  className,
  style,
}: MapProps) {
  const id = React.useId();
  const reducedMotion = useReducedMotion();
  const decoded = decodeMap(data);
  const ratio = aspect ?? naturalAspect(data, kind);
  const H = Math.round(W * ratio);
  // On a globe, dragging turns it: `spin` is added to the map's own rotation.
  const [spin, setSpin] = React.useState<[number, number]>([0, 0]);
  const projection = React.useMemo(() => {
    const p = fittedProjection(data, kind, W, H, padding);
    if (kind === "orthographic" && (spin[0] || spin[1])) {
      const [l, f, g] = p.rotate();
      p.rotate([l + spin[0], Math.max(-90, Math.min(90, f + spin[1])), g]);
    }
    return p;
  }, [data, kind, H, spin, padding]);
  const path = React.useMemo(() => geoPath(projection).digits(1), [projection]);

  const shapes = React.useMemo(() => {
    const sorted = [...decoded.regions].sort((a, b) => a.properties.name.localeCompare(b.properties.name, "fr"));
    return sorted.map((region) => {
      const d = path(region) ?? "";
      const [[x0, y0], [x1, y1]] = path.bounds(region);
      const anchor = projection(labelPoint(region)) ?? [(x0 + x1) / 2, (y0 + y1) / 2];
      return { region, d, box: [[x0, y0], [x1, y1]] as [[number, number], [number, number]], x: anchor[0], y: anchor[1] };
    }).filter((s) => s.d);
  }, [decoded, path, projection]);
  const contextPath = React.useMemo(() => (context && decoded.context ? (path(decoded.context) ?? "") : ""), [context, decoded, path]);
  const bordersPath = React.useMemo(() => path(decoded.borders) ?? "", [decoded, path]);
  const spherePath = React.useMemo(() => (kind === "orthographic" ? (path({ type: "Sphere" }) ?? "") : ""), [kind, path]);

  // View (zoom), animated with a short tween unless reduced motion is asked.
  const [view, setViewState] = React.useState<View>(IDENTITY);
  const viewRef = React.useRef(view);
  const tween = React.useRef<number>(0);
  const setView = React.useCallback(
    (next: View, animate = false) => {
      const target = clampView(next, H, maxZoom);
      cancelAnimationFrame(tween.current);
      if (!animate || reducedMotion) {
        viewRef.current = target;
        setViewState(target);
        return;
      }
      const from = viewRef.current;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 260);
        const e = 1 - (1 - t) ** 3;
        const v = { k: from.k + (target.k - from.k) * e, x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e };
        viewRef.current = v;
        setViewState(v);
        if (t < 1) tween.current = requestAnimationFrame(step);
      };
      tween.current = requestAnimationFrame(step);
    },
    [H, maxZoom, reducedMotion],
  );
  React.useEffect(() => () => cancelAnimationFrame(tween.current), []);
  // A new map or projection starts unzoomed.
  React.useEffect(() => {
    viewRef.current = IDENTITY;
    setViewState(IDENTITY); // eslint-disable-line react-hooks/set-state-in-effect -- reset on new data
    setSpin([0, 0]);
  }, [data, kind]);

  const zoomAt = React.useCallback(
    (factor: number, cx = W / 2, cy = H / 2, animate = true) => {
      const v = viewRef.current;
      const k = Math.min(maxZoom, Math.max(1, v.k * factor));
      const f = k / v.k;
      setView({ k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f }, animate);
    },
    [H, maxZoom, setView],
  );
  const zoomToBox = React.useCallback(
    ([[x0, y0], [x1, y1]]: [[number, number], [number, number]]) => {
      const k = Math.min(maxZoom, 0.8 / Math.max((x1 - x0) / W, (y1 - y0) / H, 1e-6));
      setView({ k, x: W / 2 - ((x0 + x1) / 2) * k, y: H / 2 - ((y0 + y1) / 2) * k }, true);
    },
    [H, maxZoom, setView],
  );

  // Size on screen, for pixel-based layers.
  const frameRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [unit, setUnit] = React.useState(1);
  React.useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setUnit(W / w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toMap = React.useCallback((clientX: number, clientY: number): [number, number] => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return [W / 2, H / 2];
    return [((clientX - rect.left) / rect.width) * W, ((clientY - rect.top) / rect.height) * H];
  }, [H]);

  // Wheel: Ctrl or ⌘ (and trackpad pinch) zooms; a plain wheel scrolls the page and shows a hint.
  const [hint, setHint] = React.useState(false);
  const hintTimer = React.useRef<number>(undefined);
  React.useEffect(() => {
    const el = svgRef.current;
    if (!el || !zoomable) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) {
        setHint(true);
        window.clearTimeout(hintTimer.current);
        hintTimer.current = window.setTimeout(() => setHint(false), 1400);
        return;
      }
      e.preventDefault();
      const [cx, cy] = toMap(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * 0.01), cx, cy, false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(hintTimer.current);
    };
  }, [toMap, zoomAt, zoomable]);

  // Drag to pan, two pointers to pinch.
  const pointers = React.useRef(new globalThis.Map<number, [number, number]>());
  const gesture = React.useRef<{ view: View; at: [number, number]; dist: number; moved: boolean; spin: [number, number] } | null>(null);
  const suppressClick = React.useRef(false);
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!zoomable || (e.pointerType === "mouse" && e.button !== 0)) return;
    pointers.current.set(e.pointerId, toMap(e.clientX, e.clientY));
    const pts = [...pointers.current.values()];
    const at: [number, number] = pts.length > 1 ? [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2] : pts[0];
    const dist = pts.length > 1 ? Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) : 0;
    gesture.current = { view: viewRef.current, at, dist, moved: false, spin };
    suppressClick.current = false;
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!gesture.current || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, toMap(e.clientX, e.clientY));
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (pts.length > 1 && g.dist > 0) {
      const at: [number, number] = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
      const dist = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]);
      const k = Math.min(maxZoom, Math.max(1, g.view.k * (dist / g.dist)));
      const f = k / g.view.k;
      g.moved = true;
      setView({ k, x: at[0] - (g.at[0] - g.view.x) * f, y: at[1] - (g.at[1] - g.view.y) * f });
      return;
    }
    const [x, y] = pts[0];
    const dx = x - g.at[0];
    const dy = y - g.at[1];
    if (!g.moved && Math.hypot(dx, dy) < 4 * unit) return;
    if (kind === "orthographic") {
      if (!g.moved) (e.currentTarget as SVGSVGElement).setPointerCapture?.(e.pointerId);
      g.moved = true;
      const degrees = 180 / (projection.scale() * Math.PI * g.view.k);
      setSpin([g.spin[0] + dx * degrees * 0.9, g.spin[1] - dy * degrees * 0.9]);
      return;
    }
    if (g.view.k <= 1) return;
    if (!g.moved) (e.currentTarget as SVGSVGElement).setPointerCapture?.(e.pointerId);
    g.moved = true;
    setView({ k: g.view.k, x: g.view.x + dx, y: g.view.y + dy });
  };
  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    if (gesture.current?.moved) suppressClick.current = true;
    if (pointers.current.size === 0) gesture.current = null;
    else {
      const pts = [...pointers.current.values()];
      gesture.current = { view: viewRef.current, at: pts[0], dist: 0, moved: true, spin };
    }
  };

  // Hover and focus, shared with the tooltip.
  const [hover, setHoverState] = React.useState<MapHover | null>(null);
  const setHover = React.useCallback(
    (h: MapHover | null) => {
      setHoverState(h);
      onHoverChange?.(h);
    },
    [onHoverChange],
  );

  const shapeById = React.useMemo(() => new globalThis.Map(shapes.map((s) => [s.region.id, s])), [shapes]);
  const [active, setActive] = React.useState<string | null>(null);
  const activeId = active && shapeById.has(active) ? active : (shapes[0]?.region.id ?? null);
  const regionEls = React.useRef(new globalThis.Map<string, SVGPathElement>());

  const name = (r: RegionFeature) => (regionLabel ? regionLabel(r) : r.properties.name);
  const hoverFor = (s: (typeof shapes)[number], source: MapHover["source"], at?: [number, number]): MapHover => {
    const v = viewRef.current;
    return {
      key: s.region.id,
      title: s.region.properties.name,
      detail: regionDetail?.(s.region),
      region: s.region,
      x: at ? at[0] : s.x * v.k + v.x,
      y: at ? at[1] : s.y * v.k + v.y,
      source,
    };
  };

  const ensureVisible = (s: (typeof shapes)[number]) => {
    const v = viewRef.current;
    const x = s.x * v.k + v.x;
    const y = s.y * v.k + v.y;
    if (x < 0 || x > W || y < 0 || y > H) setView({ k: v.k, x: W / 2 - s.x * v.k, y: H / 2 - s.y * v.k }, true);
  };

  const activate = (s: (typeof shapes)[number]) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    onRegionClick?.(s.region);
  };

  const onRegionKey = (e: React.KeyboardEvent<SVGPathElement>, s: (typeof shapes)[number]) => {
    const dirs: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    let next: string | null = null;
    if (dirs[e.key]) next = nextInDirection(shapes.map((x) => ({ id: x.region.id, x: x.x, y: x.y })), s.region.id, ...dirs[e.key]);
    else if (e.key === "Home") next = shapes[0]?.region.id ?? null;
    else if (e.key === "End") next = shapes[shapes.length - 1]?.region.id ?? null;
    else if ((e.key === "Enter" || e.key === " ") && regionMode !== "focus") {
      e.preventDefault();
      onRegionClick?.(s.region);
      return;
    } else if (e.key === "Escape") {
      setHover(null);
      return;
    } else return;
    e.preventDefault();
    if (next) {
      setActive(next);
      regionEls.current.get(next)?.focus();
    }
  };

  const onMapKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!zoomable) return;
    if (e.key === "+" || e.key === "=") zoomAt(1.6);
    else if (e.key === "-" || e.key === "_") zoomAt(1 / 1.6);
    else if (e.key === "0") setView(IDENTITY, true);
    else return;
    e.preventDefault();
  };

  // Region names that fit at the current zoom, biggest regions first, never on top of each other.
  // Small capitals, so they read apart from city names.
  const labelSize = 10 * unit;
  const { shownLabels, labelBoxes } = React.useMemo(() => {
    const out: { s: (typeof shapes)[number]; x: number; y: number }[] = [];
    const boxes: [number, number, number, number][] = [];
    if (!labels) return { shownLabels: out, labelBoxes: boxes };
    const area = (s: (typeof shapes)[number]) => (s.box[1][0] - s.box[0][0]) * (s.box[1][1] - s.box[0][1]);
    for (const s of [...shapes].sort((a, b) => area(b) - area(a))) {
      const w = (s.box[1][0] - s.box[0][0]) * view.k;
      const h = (s.box[1][1] - s.box[0][1]) * view.k;
      const text = s.region.properties.name.length * labelSize * 0.72 + labelSize;
      if (w < text || h < labelSize * 1.8) continue;
      const x = s.x * view.k + view.x;
      const y = s.y * view.k + view.y;
      const box: [number, number, number, number] = [x - text / 2, y - labelSize * 0.8, x + text / 2, y + labelSize * 0.8];
      if (boxes.some((b) => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) continue;
      boxes.push(box);
      out.push({ s, x, y });
    }
    return { shownLabels: out, labelBoxes: boxes };
  }, [labels, shapes, view, labelSize]);

  const project = React.useCallback(
    (point: [number, number]): [number, number] | null => {
      if (kind === "orthographic") {
        const r = projection.rotate();
        const center: [number, number] = [-r[0], -r[1]];
        const dLon = ((point[0] - center[0]) * Math.PI) / 180;
        const cos = Math.sin((center[1] * Math.PI) / 180) * Math.sin((point[1] * Math.PI) / 180) + Math.cos((center[1] * Math.PI) / 180) * Math.cos((point[1] * Math.PI) / 180) * Math.cos(dLon);
        if (cos < 0) return null;
      }
      const p = projection(point);
      return p ? [p[0] * view.k + view.x, p[1] * view.k + view.y] : null;
    },
    [kind, projection, view],
  );

  const [overlay, setOverlay] = React.useState<HTMLDivElement | null>(null);
  const ctx: MapContextValue = { data, width: W, height: H, unit, projection, view, project, hover, setHover, zoomToBox, overlay, reducedMotion, labelBoxes };

  const groupRole = regionMode === "select" ? "listbox" : regionMode === "button" ? "group" : "list";
  const itemRole = regionMode === "select" ? "option" : regionMode === "button" ? "button" : "listitem";
  const showControls = (controls ?? zoomable) && zoomable;
  const dim = emphasis && emphasis.size > 0;
  const hoverShape = hover?.region ? shapeById.get(hover.region.id) : undefined;
  const regionCount = shapes.length;

  return (
    <MapContext.Provider value={ctx}>
      <div data-slot="map" className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-3", className)} style={style}>
        <div ref={frameRef} className="relative overflow-hidden rounded-lg" onKeyDown={onMapKey}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            role={regionMode === "none" ? "img" : "group"}
            aria-label={label ?? data.name}
            aria-describedby={regionMode === "none" ? undefined : `${id}-help`}
            className={cn("block h-auto w-full select-none", zoomable && (view.k > 1 || kind === "orthographic") && "cursor-grab active:cursor-grabbing")}
            style={{ touchAction: !zoomable ? "auto" : view.k > 1 || kind === "orthographic" ? "none" : "pan-x pan-y" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={(e) => {
              if (!zoomable) return;
              const [cx, cy] = toMap(e.clientX, e.clientY);
              zoomAt(e.shiftKey ? 1 / 2 : 2, cx, cy);
            }}
            onPointerLeave={() => hover?.source === "pointer" && setHover(null)}
          >
            {spherePath && <path d={spherePath} fill={MAP_SPHERE} aria-hidden="true" />}
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {contextPath && <path d={contextPath} fill={MAP_CONTEXT} stroke={MAP_BORDER} strokeWidth={0.75} vectorEffect="non-scaling-stroke" aria-hidden="true" />}
              <g
                role={regionMode === "none" ? undefined : groupRole}
                aria-hidden={regionMode === "none" || undefined}
                aria-label={regionMode === "none" ? undefined : regionMode === "select" ? `Régions de ${data.name}` : `Régions (${regionCount})`}
                aria-multiselectable={regionMode === "select" || undefined}
              >
                {shapes.map((s) => {
                  const r = s.region;
                  const isSelected = selected?.has(r.id) ?? false;
                  const isHover = hover?.key === r.id;
                  const custom = regionFill?.(r);
                  const fill = isSelected ? MAP_ACCENT : isHover && !custom ? `color-mix(in oklab, ${MAP_ACCENT} 32%, ${MAP_LAND})` : (custom ?? MAP_LAND);
                  const faded = dim && !emphasis!.has(r.id);
                  return (
                    <path
                      key={r.id}
                      ref={(el) => {
                        if (el) regionEls.current.set(r.id, el);
                        else regionEls.current.delete(r.id);
                      }}
                      d={s.d}
                      role={regionMode === "none" ? undefined : itemRole}
                      tabIndex={regionMode === "none" ? undefined : r.id === activeId ? 0 : -1}
                      aria-label={regionMode === "none" ? undefined : name(r)}
                      aria-selected={regionMode === "select" ? isSelected : undefined}
                      data-region={r.id}
                      data-selected={isSelected || undefined}
                      fill={fill}
                      fillOpacity={faded ? 0.28 : 1}
                      className={cn(
                        "outline-none transition-[fill,fill-opacity] duration-150 motion-reduce:transition-none",
                        regionMode !== "focus" && "cursor-pointer",
                      )}
                      onPointerEnter={regionMode === "none" ? undefined : (e) => setHover(hoverFor(s, "pointer", toMap(e.clientX, e.clientY)))}
                      onPointerMove={(e) => {
                        if (e.pointerType !== "mouse") return;
                        const at = toMap(e.clientX, e.clientY);
                        setHoverState((h) => (h && h.key === r.id ? { ...h, x: at[0], y: at[1] } : h));
                      }}
                      onFocus={() => {
                        setActive(r.id);
                        ensureVisible(s);
                        setHover(hoverFor(s, "focus"));
                      }}
                      onBlur={() => setHoverState((h) => (h?.source === "focus" && h.key === r.id ? null : h))}
                      onClick={() => activate(s)}
                      onKeyDown={(e) => onRegionKey(e, s)}
                    />
                  );
                })}
              </g>
              <path d={bordersPath} fill="none" stroke={MAP_BORDER} strokeWidth={0.9} strokeLinejoin="round" vectorEffect="non-scaling-stroke" pointerEvents="none" aria-hidden="true" />
              {hoverShape && (
                <path d={hoverShape.d} fill="none" stroke="var(--foreground)" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" pointerEvents="none" aria-hidden="true" />
              )}
            </g>
            {shownLabels.length > 0 && (
              <g aria-hidden="true" pointerEvents="none" className="font-sans">
                {shownLabels.map(({ s: shape, x, y }) => (
                  <text
                    key={shape.region.id}
                    x={x}
                    y={y}
                    fontSize={labelSize}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontWeight={600}
                    letterSpacing={labelSize * 0.08}
                    fill={selected?.has(shape.region.id) ? "var(--primary-foreground, var(--background))" : "var(--foreground)"}
                    fillOpacity={selected?.has(shape.region.id) ? 1 : 0.66}
                    style={{ textTransform: "uppercase" }}
                  >
                    {shape.region.properties.name}
                  </text>
                ))}
              </g>
            )}
            <g data-layer="overlay">{children}</g>
          </svg>
          <div ref={setOverlay} className="pointer-events-none absolute inset-0" />
          {showControls && (
            <div className="absolute right-2 bottom-2 flex flex-col gap-1">
              <ZoomButton label="Zoomer" onClick={() => zoomAt(1.6)} disabled={view.k >= maxZoom - 1e-3}>
                <path d="M8 3.5v9M3.5 8h9" />
              </ZoomButton>
              <ZoomButton label="Dézoomer" onClick={() => zoomAt(1 / 1.6)} disabled={view.k <= 1 + 1e-3}>
                <path d="M3.5 8h9" />
              </ZoomButton>
              <ZoomButton label="Recadrer" onClick={() => setView(IDENTITY, true)} disabled={view.k <= 1 + 1e-3}>
                <path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" />
              </ZoomButton>
            </div>
          )}
          {zoomable && (
            <p
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 rounded-md bg-popover px-2.5 py-1 text-xs text-popover-foreground transition-opacity duration-200 motion-reduce:transition-none",
                hint ? "opacity-100" : "opacity-0",
              )}
            >
              Ctrl ou ⌘ + molette pour zoomer
            </p>
          )}
          {regionMode !== "none" && (
          <p id={`${id}-help`} className="sr-only">
            Flèches : région voisine. {regionMode === "select" ? "Entrée ou Espace : sélectionner. " : regionMode === "button" ? "Entrée : ouvrir. " : ""}
            {zoomable ? "+ et − : zoomer, 0 : recadrer." : ""}
          </p>
          )}
        </div>
        {footer}
        {list !== false && (
          <details className="group rounded-lg bg-surface-1 text-sm" data-slot="map-list">
            <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-[13px] text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 transition-transform group-open:rotate-90 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 4 4 4-4 4" />
              </svg>
              {listTitle ?? `Voir sous forme de liste (${regionCount})`}
            </summary>
            <div className="max-h-72 overflow-auto px-3 pb-3" tabIndex={-1}>
              {list ?? (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-4 gap-y-1 text-[13px]">
                  {shapes.map((s) => (
                    <li key={s.region.id} className="flex justify-between gap-2">
                      <span>{s.region.properties.name}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">{s.region.id}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        )}
      </div>
    </MapContext.Provider>
  );
}

function ZoomButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-8 place-items-center rounded-md bg-popover text-popover-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 motion-reduce:transition-none"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

/** Renders HTML over the map (tooltips), in the map's overlay layer. */
export function MapOverlay({ children }: { children: React.ReactNode }) {
  const { overlay } = useMap();
  return overlay ? createPortal(children, overlay) : null;
}

export { MapRoot as Map };
export type { MapData, MapProjection, RegionFeature } from "./map-core";
