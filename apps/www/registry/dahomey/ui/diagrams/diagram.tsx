"use client";

import * as React from "react";
import {
  clampView,
  countAt,
  describeSteps,
  FIT,
  formatCount,
  layoutDiagram,
  neighbourhood,
  ranks,
  scenarioOf,
  stacks,
  stepEdges,
  stepStates,
  toneColour,
  zoomViewBox,
  type Counter,
  type DiagramData,
  type DiagramLayout,
  type DiagramPreset,
  type PlacedEdge,
  type PlacedNode,
  type Point,
  type StepState,
  type View,
} from "./geometry";

export type { DiagramData, DiagramPreset } from "./geometry";

/** An icon component drawn inside a node, e.g. one from lucide-react. */
export type DiagramIcon = React.ComponentType<{
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  size?: number;
  color?: string;
  strokeWidth?: number;
  "aria-hidden"?: boolean;
}>;

/** static: drawn, still · hidden: waiting to enter the view · drawing: drawing in · live: flowing. */
export type DiagramPhase = "static" | "hidden" | "drawing" | "live";

/** Delay between two ranks of the draw-in, and the time one edge takes to draw. */
export const STAGGER_MS = 110;
export const DRAW_MS = 700;
/** Time a scenario step runs, and the pause before the scenario starts over. */
export const STEP_MS = 1400;
const REST_MS = 2200;
const COUNT_MS = 1200;
/** Dash flow speed and packet speed, in pixels per second. */
const FLOW_SPEED = 22;
const PACKET_SPEED = 120;
/** Length of the beam behind a packet, in pixels. */
const BEAM = 26;
const FLOW_DASH = "1 7";
const FLOW_PERIOD = 8;

const REDUCE = "(prefers-reduced-motion: reduce)";
const INK = "var(--foreground)";
const MUTED = "var(--muted-foreground)";
/** Node faces: raised a step above the page in dark mode, white on the page in light mode. */
const FACE = "var(--dg-face)";
const FACES = "light-dark(var(--surface-1, #ffffff), var(--surface-2, #1d1f18))";
const MONO = "var(--font-mono, ui-monospace, monospace)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia?.(REDUCE);
  mql?.addEventListener("change", onChange);
  return () => mql?.removeEventListener("change", onChange);
}

/** True when the visitor asks for reduced motion; false on the server. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(REDUCE).matches ?? false,
    () => false,
  );
}

export type DiagramProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** A ready-made diagram (its data and icons). `data` and `icons` win over it. */
  preset?: Pick<DiagramPreset, "data" | "icons">;
  data?: DiagramData;
  /** Icons the nodes name with `icon`, e.g. `{ Bot, Database }` from lucide-react. */
  icons?: Record<string, DiagramIcon>;
  /** Draw-in, dash flow, packets and counters. Off, or under reduced motion, the diagram is still. */
  animate?: boolean;
  /** Plays the scenario on its own, step after step, while the diagram is in view. */
  autoplay?: boolean;
  /** Shows the toolbar: play the scenario, zoom in, zoom out, fit. Drag to pan once zoomed. */
  controls?: boolean;
  /** Accessible name of the list of steps read by screen readers. */
  stepsLabel?: string;
};

type Mode = "auto" | "playing" | "paused";

/**
 * A line diagram from data: nodes on a grid, edges between them. On entering the view the
 * edges draw in rank by rank, then dashes flow and packets travel along them, and the
 * scenario runs: its steps light up one after the other, counters count up. Hovering a node
 * lights it, its edges and its neighbours. With `controls`, a toolbar plays the scenario
 * step by step (with captions) and zooms; drag pans. Narrow containers get the tall layout,
 * or a scaled-down copy. Screen readers get the summary and the list of steps.
 */
export function Diagram({
  preset,
  data: ownData,
  icons: ownIcons,
  animate = true,
  autoplay = true,
  controls = false,
  stepsLabel = "Étapes",
  className,
  style,
  ...props
}: DiagramProps) {
  const data = (ownData ?? preset?.data) as DiagramData;
  const icons = ownIcons ?? (preset?.icons as Record<string, DiagramIcon> | undefined);
  const reduced = useReducedMotion();
  const motion = animate && !reduced;
  const root = React.useRef<HTMLDivElement>(null);
  const [phase, setPhase] = React.useState<DiagramPhase>("static");
  const [hover, setHover] = React.useState<string | null>(null);
  const [step, setStep] = React.useState(-1);
  const [mode, setMode] = React.useState<Mode>("auto");
  const [view, setView] = React.useState<View>(FIT);
  const stepsId = React.useId();

  const wide = React.useMemo(() => layoutDiagram(data, "wide"), [data]);
  const tall = React.useMemo(() => (stacks(data) ? layoutDiagram(data, "tall") : null), [data]);
  const order = React.useMemo(() => ranks(data), [data]);
  const steps = React.useMemo(() => describeSteps(data), [data]);
  const scenario = React.useMemo(() => scenarioOf(data), [data]);
  const lit = React.useMemo(() => (hover ? neighbourhood(data, hover) : null), [data, hover]);
  const states = React.useMemo(() => (step >= 0 ? stepStates(scenario, step) : null), [scenario, step]);
  const carrying = React.useMemo(() => stepEdges(data, scenario, step), [data, scenario, step]);
  const drawTime = (Math.max(0, ...order.values()) + 1) * STAGGER_MS + DRAW_MS;
  const last = scenario.length - 1;

  // Draw-in: hidden until the diagram enters the view, then drawn rank by rank, then live.
  React.useEffect(() => {
    const el = root.current;
    if (!motion || !el || typeof IntersectionObserver === "undefined") {
      setPhase("static");
      return;
    }
    setPhase((p) => (p === "static" ? "hidden" : p));
    let frame = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        // Two frames: the hidden state is painted before the transition starts.
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            setPhase((p) => (p === "hidden" ? "drawing" : p));
            timer = window.setTimeout(() => setPhase((p) => (p === "drawing" ? "live" : p)), drawTime);
          });
        });
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
    // drawTime only matters for the first draw-in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion]);

  // The scenario: on its own while live (paused under the pointer), or played from the toolbar.
  const running = mode === "playing" || (mode === "auto" && autoplay && phase === "live" && !hover);
  React.useEffect(() => {
    if (!running || last < 0) return;
    const atEnd = step >= last;
    const wait = step < 0 ? 600 : atEnd ? REST_MS : STEP_MS;
    const timer = window.setTimeout(() => {
      if (!atEnd) setStep(step + 1);
      else if (mode === "playing") setMode("auto");
      else setStep(-1);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [running, step, last, mode]);

  // Live: dashes flow and packets travel, while the diagram is in view and the tab visible.
  React.useEffect(() => {
    const el = root.current;
    if (phase !== "live" || !el) return;
    let visible = true;
    const io = new IntersectionObserver((entries) => (visible = entries.some((e) => e.isIntersecting)));
    io.observe(el);
    const routes = new WeakMap<SVGPathElement, { d: string; points: Point[] }>();
    const route = (path: SVGPathElement) => {
      const d = path.getAttribute("d") ?? "";
      const known = routes.get(path);
      if (known?.d === d) return known.points;
      if (typeof path.getTotalLength !== "function") return null;
      const total = path.getTotalLength();
      const points: Point[] = Array.from({ length: 65 }, (_, i) => {
        const p = path.getPointAtLength((total * i) / 64);
        return [p.x, p.y];
      });
      routes.set(path, { d, points });
      return points;
    };
    const t0 = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const t = Math.max(0, now - t0) / 1000;
      for (const p of el.querySelectorAll<SVGElement>("[data-flow]")) p.style.strokeDashoffset = String(-((t * FLOW_SPEED) % FLOW_PERIOD));
      // A running node breathes: its ring fades in and out, slowly.
      for (const r of el.querySelectorAll<SVGElement>("[data-breathe]")) r.style.opacity = (0.35 + 0.35 * Math.sin(t * 3.2)).toFixed(3);
      for (const c of el.querySelectorAll<SVGCircleElement>("[data-packet]")) {
        const path = c.parentElement?.querySelector<SVGPathElement>("path[data-route]");
        const points = path && route(path);
        if (!points) continue;
        const raw = (((t / Number(c.dataset.duration) + Number(c.dataset.offset)) % 1) + 1) % 1;
        if (!Number.isFinite(raw)) continue;
        // Eased in and out: the packet leaves gently and slows before it arrives.
        let f = 0.5 - Math.cos(Math.PI * raw) / 2;
        if (c.dataset.back !== undefined) f = 1 - f;
        const i = f * 64;
        const [a, b] = [points[Math.floor(i)], points[Math.min(64, Math.floor(i) + 1)]];
        const k = i - Math.floor(i);
        c.setAttribute("cx", (a[0] + (b[0] - a[0]) * k).toFixed(2));
        c.setAttribute("cy", (a[1] + (b[1] - a[1]) * k).toFixed(2));
        const opacity = String(Math.min(1, Math.sin(Math.PI * raw) * 4));
        c.style.opacity = opacity;
        // The beam: a short stroke of the path, ending at the packet.
        const beam = c.previousElementSibling as SVGPathElement | null;
        if (beam?.dataset.beam !== undefined) {
          const seg = Number(beam.dataset.beam);
          beam.style.strokeDashoffset = String(c.dataset.back !== undefined ? -f * 1000 : seg - f * 1000);
          beam.style.opacity = opacity;
        }
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [phase]);

  const play = () => {
    if (mode === "playing") return setMode("paused");
    setMode("playing");
    if (mode !== "paused" || step >= last) setStep(0);
  };
  const zoom = (factor: number) => setView((v) => clampView({ ...v, k: v.k * factor }));

  // Drag to pan, once zoomed in; ctrl or ⌘ + wheel zooms.
  const drag = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const pan = {
    onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => {
      if (view.k <= 1 || !controls) return;
      const r = e.currentTarget.getBoundingClientRect();
      drag.current = { x: e.clientX, y: e.clientY, w: r.width, h: r.height };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => {
      const d = drag.current;
      if (!d) return;
      const dx = (e.clientX - d.x) / d.w;
      const dy = (e.clientY - d.y) / d.h;
      d.x = e.clientX;
      d.y = e.clientY;
      setView((v) => clampView({ ...v, x: v.x - dx / v.k, y: v.y - dy / v.k }));
    },
    onPointerUp: () => (drag.current = null),
    onWheel: (e: React.WheelEvent<SVGSVGElement>) => {
      if (!controls || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2);
    },
  };

  const shared = { data, icons, phase, order, hover, lit, states, carrying, view, controls, pan, onHover: setHover, stepsId };
  const caption = step >= 0 ? scenario[step]?.caption : undefined;
  return (
    <div
      ref={root}
      data-phase={phase}
      data-step={step}
      style={{ ["--dg-face" as string]: FACES, ...style }}
      data-hover={hover ?? ""}
      className={["@container relative", className].filter(Boolean).join(" ")}
      {...props}
    >
      {controls && (
        <div className="mb-2 flex flex-wrap items-center gap-1" data-diagram-controls="">
          <ToolButton onClick={play} label={mode === "playing" ? "Mettre en pause" : "Jouer le scénario"} wide>
            {mode === "playing" ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5.5v13l10-6.5z" />}
            <span>{mode === "playing" ? "Pause" : "Jouer le scénario"}</span>
          </ToolButton>
          <span className="ml-auto" />
          <ToolButton onClick={() => zoom(1 / 1.4)} label="Dézoomer" disabled={view.k <= 1}>
            <path d="M6 12h12" />
          </ToolButton>
          <ToolButton onClick={() => zoom(1.4)} label="Zoomer" disabled={view.k >= 4}>
            <path d="M12 6v12M6 12h12" />
          </ToolButton>
          <ToolButton onClick={() => setView(FIT)} label="Ajuster" disabled={view.k === 1}>
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </ToolButton>
        </div>
      )}
      <DiagramSvg lay={wide} {...shared} className={tall ? "block @max-[24rem]:hidden" : "block"} />
      {tall && <DiagramSvg lay={tall} {...shared} className="hidden @max-[24rem]:block" />}
      {controls && (
        <p aria-live="polite" data-diagram-caption="" className="mt-2 min-h-5 text-center text-xs text-[var(--muted-foreground)]">
          {mode !== "auto" && caption ? `${step + 1}/${scenario.length} · ${caption}` : ""}
        </p>
      )}
      <ol id={stepsId} aria-label={stepsLabel} className="sr-only">
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
    </div>
  );
}

function ToolButton({
  onClick,
  label,
  disabled,
  wide,
  children,
}: {
  onClick: () => void;
  label: string;
  disabled?: boolean;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const [icon, ...text] = React.Children.toArray(children);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={wide ? undefined : label}
      title={label}
      className={[
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[var(--surface-2,var(--muted))] text-xs text-[var(--foreground)] transition-colors outline-none hover:bg-[var(--surface-3,var(--accent))] focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-40 motion-reduce:transition-none",
        wide ? "px-3" : "w-8",
      ].join(" ")}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        {icon}
      </svg>
      {text}
    </button>
  );
}

type SvgProps = {
  lay: DiagramLayout;
  data: DiagramData;
  icons?: Record<string, DiagramIcon>;
  phase: DiagramPhase;
  order: Map<string, number>;
  hover: string | null;
  lit: { nodes: Set<string>; edges: Set<number> } | null;
  states: Map<string, StepState> | null;
  carrying: Set<number>;
  view: View;
  controls: boolean;
  pan: Record<string, unknown>;
  onHover: (id: string | null) => void;
  stepsId: string;
  className: string;
};

/** Hover dims what is not lit; during the draw-in, things rise and fade in rank by rank. */
function fade(phase: DiagramPhase, delay: number, opacity: number): React.CSSProperties {
  if (phase === "hidden") return { opacity: 0, transform: "translateY(5px)", transition: "none" };
  if (phase === "drawing")
    return { opacity, transform: "none", transition: `opacity 520ms ease ${delay}ms, transform 620ms cubic-bezier(.2,.7,.2,1) ${delay}ms` };
  return { opacity, transition: phase === "live" ? "opacity 260ms ease" : undefined };
}

export type NodeState = "idle" | "active" | "near" | "dim" | StepState;

/** Hairlines stay one device pixel wide whatever the diagram's scale. */
const HAIR = { vectorEffect: "non-scaling-stroke" } as const;
const TEXT: React.CSSProperties = { fontFeatureSettings: '"tnum" 1, "ss01" 1' };
const MONO_TEXT: React.CSSProperties = { fontFamily: MONO, fontFeatureSettings: '"tnum" 1' };

function DiagramSvg({ lay, data, icons, phase, order, hover, lit, states, carrying, view, controls, pan, onHover, stepsId, className }: SvgProps) {
  const [x, y, w, h] = zoomViewBox(lay.viewBox, view);
  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      role="img"
      aria-label={`${data.title}. ${data.summary}`}
      aria-describedby={stepsId}
      data-layout={lay.layout}
      data-zoom={view.k}
      className={className}
      style={{ width: "100%", height: "auto", overflow: controls ? "hidden" : "visible", cursor: view.k > 1 ? "grab" : undefined, touchAction: view.k > 1 ? "none" : undefined }}
      fill="none"
      onPointerLeave={() => onHover(null)}
      {...pan}
    >
      {lay.groups.map((g) => (
        <g key={g.id} data-group={g.id} style={fade(phase, 0, lit ? 0.45 : 1)}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={14} fill={INK} fillOpacity={0.022} stroke={INK} strokeOpacity={0.12} strokeDasharray="2 3" style={HAIR} />
          <text x={g.x + 14} y={g.y + 15} fontSize={8.5} letterSpacing="0.12em" fill={MUTED} style={{ ...MONO_TEXT, textTransform: "uppercase" }}>
            {g.label}
          </text>
        </g>
      ))}
      {lay.edges.map((e) => (
        <Edge
          key={e.index}
          edge={e}
          phase={phase}
          delay={(order.get(e.from) ?? 0) * STAGGER_MS + STAGGER_MS / 2}
          lit={lit ? lit.edges.has(e.index) : states ? carrying.has(e.index) || null : null}
          dim={lit ? !lit.edges.has(e.index) : false}
        />
      ))}
      {lay.labels.map((l, i) => (
        <text
          key={i}
          x={l.x}
          y={l.y}
          textAnchor={l.align ?? "middle"}
          dominantBaseline="central"
          fontSize={9}
          letterSpacing="0.1em"
          fill={MUTED}
          style={{ ...fade(phase, 0, lit ? 0.45 : 1), ...MONO_TEXT, textTransform: "uppercase" }}
        >
          {l.text}
        </text>
      ))}
      {lay.nodes.map((n) => {
        const state: NodeState = lit
          ? n.id === hover
            ? "active"
            : lit.nodes.has(n.id)
              ? "near"
              : "dim"
          : (states?.get(n.id) ?? "idle");
        const opacity = state === "dim" ? 0.28 : state === "pending" ? 0.62 : 1;
        return (
          <Node
            key={n.id}
            node={n}
            icon={n.icon ? icons?.[n.icon] : undefined}
            style={fade(phase, (order.get(n.id) ?? 0) * STAGGER_MS, opacity)}
            state={state}
            phase={phase}
            onHover={onHover}
          />
        );
      })}
    </svg>
  );
}

const ARROW = "M -4.5 -3 L 0 0 L -4.5 3";
const angle = ([dx, dy]: Point) => (Math.atan2(dy, dx) * 180) / Math.PI;
const fmt = (n: number) => Math.round(n * 100) / 100;

function Edge({ edge: e, phase, delay, lit, dim }: { edge: PlacedEdge; phase: DiagramPhase; delay: number; lit: boolean | null; dim: boolean }) {
  const tone = toneColour(e.tone);
  const on = lit === true;
  const draws = !e.dashed && (phase === "hidden" || phase === "drawing");
  const base: React.CSSProperties = draws
    ? phase === "hidden"
      ? { ...HAIR, strokeDasharray: "1 1", strokeDashoffset: 1, transition: "none" }
      : { ...HAIR, strokeDasharray: "1 1", strokeDashoffset: 0, transition: `stroke-dashoffset ${DRAW_MS}ms cubic-bezier(.65,0,.35,1) ${delay}ms` }
    : { ...HAIR, transition: phase === "live" ? "stroke 260ms ease, stroke-opacity 260ms ease" : undefined };
  const after = delay + DRAW_MS * 0.8;
  const flows = e.flow !== false;
  const packets = flows && phase === "live" ? Math.max(0, Math.min(4, e.packets ?? 1)) : 0;
  const duration = fmt(Math.max(1.6, e.length / PACKET_SPEED));
  const seg = fmt(Math.min(400, (BEAM / Math.max(1, e.length)) * 1000));
  const appear: React.CSSProperties | undefined =
    phase === "hidden" ? { opacity: 0 } : phase === "drawing" ? { opacity: 1, transition: `opacity 300ms ease ${after}ms` } : undefined;
  const arrow = (at: Point, dir: Point, end: string) => (
    <path
      data-arrow={end}
      d={ARROW}
      transform={`translate(${fmt(at[0])} ${fmt(at[1])}) rotate(${fmt(angle(dir))})`}
      stroke={on ? tone : INK}
      strokeOpacity={on ? 0.95 : 0.4}
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ ...HAIR, ...appear }}
    />
  );
  const packet = (i: number, back: boolean) => (
    <React.Fragment key={`${back ? "b" : "f"}${i}`}>
      <path d={e.d} data-beam={seg} pathLength={1000} stroke={tone} strokeWidth={1.5} strokeLinecap="round" strokeDasharray={`${seg} 2000`} style={{ ...HAIR, opacity: 0 }} />
      <circle
        data-packet=""
        data-back={back ? "" : undefined}
        data-offset={back ? (i + 0.5) / packets : i / packets}
        data-duration={duration}
        cx={back ? e.end[0] : e.start[0]}
        cy={back ? e.end[1] : e.start[1]}
        r={2.25}
        fill={tone}
        style={{ opacity: 0 }}
      />
    </React.Fragment>
  );
  return (
    <g data-edge={e.index} data-state={dim ? "dim" : on ? "lit" : "idle"} style={{ opacity: dim ? 0.16 : 1, transition: phase === "live" ? "opacity 260ms ease" : undefined }}>
      <path
        data-route=""
        d={e.d}
        pathLength={draws ? 1 : undefined}
        stroke={on ? tone : INK}
        strokeOpacity={on ? 0.85 : 0.2}
        strokeWidth={1}
        strokeDasharray={e.dashed ? "3 4" : undefined}
        strokeLinecap="round"
        style={base}
      />
      {flows && (
        <path data-flow="" d={e.d} stroke={tone} strokeOpacity={on ? 0.9 : 0.55} strokeWidth={1.25} strokeDasharray={FLOW_DASH} strokeLinecap="round" style={{ ...HAIR, ...appear }} />
      )}
      {arrow(e.end, e.endDir, "end")}
      {e.both && arrow(e.start, [-e.startDir[0], -e.startDir[1]], "start")}
      {Array.from({ length: packets }, (_, i) => packet(i, false))}
      {e.both && Array.from({ length: packets }, (_, i) => packet(i, true))}
      {e.label && <EdgeLabel at={e.mid} text={e.label} style={appear} />}
    </g>
  );
}

function EdgeLabel({ at, text, style }: { at: Point; text: string; style?: React.CSSProperties }) {
  const w = text.length * 5.6 + 14;
  return (
    <g data-edge-label="" style={style}>
      <rect x={fmt(at[0] - w / 2)} y={fmt(at[1] - 9)} width={fmt(w)} height={18} rx={9} fill={FACE} stroke={INK} strokeOpacity={0.1} style={HAIR} />
      <text x={fmt(at[0])} y={fmt(at[1])} textAnchor="middle" dominantBaseline="central" fontSize={9.5} letterSpacing="0.01em" fill={MUTED} style={MONO_TEXT}>
        {text}
      </text>
    </g>
  );
}

/** A counter's text: counts up when `play` turns on (and the diagram moves), else shows the value. */
function CountText({ counter, play, still, ...props }: { counter: Counter; play: boolean; still: boolean } & React.SVGProps<SVGTextElement>) {
  const [t, setT] = React.useState(1);
  React.useEffect(() => {
    if (!play || still) return;
    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / COUNT_MS);
      setT(k);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [play, still]);
  return (
    <text data-count={counter.to} {...props}>
      {formatCount(counter, countAt(counter, still ? 1 : t))}
    </text>
  );
}

/**
 * A node: a face a tint above the page, a one-pixel edge and a hairline plinth under it for
 * depth; its icon sits on a tile tinted with the node's colour. Running, its edge takes the
 * colour and a ring breathes around it; done, its edge keeps a trace of the colour.
 */
function Node({
  node: n,
  icon: Icon,
  style,
  state,
  phase,
  onHover,
}: {
  node: PlacedNode;
  icon?: DiagramIcon;
  style: React.CSSProperties;
  state: NodeState;
  phase: DiagramPhase;
  onHover: (id: string | null) => void;
}) {
  const tone = toneColour(n.tone);
  const hot = state === "active" || state === "running";
  const coloured = !!n.tone || hot;
  // Done: the edge keeps a trace of the colour.
  const edge = hot || state === "done" ? tone : INK;
  const edgeOpacity = hot ? 0.9 : state === "done" ? 0.4 : state === "near" ? 0.3 : 0.14;
  const left = n.x - n.w / 2;
  const top = n.y - n.h / 2;
  const round = n.kind === "circle" || n.kind === "icon";
  const r = Math.min(n.w, n.h) / 2;
  const still = phase === "static" || phase === "hidden";
  const counting = phase === "drawing" || state === "running";
  const two = !!(n.sub || n.count) && n.kind === "box";
  const smooth = phase === "live" ? "stroke 260ms ease, stroke-opacity 260ms ease, fill-opacity 260ms ease" : undefined;
  const ink = coloured ? tone : INK;

  const second = (x: number, y: number, anchor: "start" | "middle") =>
    n.count ? (
      <CountText counter={n.count} play={counting} still={still && state !== "running"} x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={9.5} fill={hot ? tone : MUTED} style={MONO_TEXT} />
    ) : n.sub ? (
      <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={9.5} fill={MUTED} style={MONO_TEXT}>
        {n.sub}
      </text>
    ) : null;

  // The icon's tile: a rounded square tinted with the node's colour.
  const tile = (cx: number, cy: number, size: number, iconSize: number) =>
    Icon ? (
      <>
        <rect x={cx - size / 2} y={cy - size / 2} width={size} height={size} rx={size * 0.3} fill={coloured ? tone : INK} fillOpacity={coloured ? (hot ? 0.18 : 0.12) : 0.06} style={{ transition: smooth }} />
        <Icon x={cx - iconSize / 2} y={cy - iconSize / 2} width={iconSize} height={iconSize} size={iconSize} strokeWidth={1.6} color={ink} aria-hidden />
      </>
    ) : null;

  let body: React.ReactNode;
  if (round) {
    const ringR = r + (n.kind === "circle" ? 8 : 5);
    body = (
      <>
        {n.kind === "circle" && <circle cx={n.x} cy={n.y} r={r + 8} stroke={coloured ? tone : INK} strokeOpacity={0.12} style={HAIR} />}
        {state === "running" && <circle data-breathe="" cx={n.x} cy={n.y} r={ringR + (n.kind === "circle" ? 6 : 0)} stroke={tone} strokeOpacity={0.7} style={{ ...HAIR, opacity: 0.5 }} />}
        <circle cx={n.x} cy={n.y + 2} r={r} fill={INK} fillOpacity={0.035} />
        <circle cx={n.x} cy={n.y} r={r} fill={FACE} stroke={edge} strokeOpacity={edgeOpacity} style={{ ...HAIR, transition: smooth }} />
        {n.kind === "circle" ? (
          <>
            {Icon && tile(n.x, n.y - 9, 24, 14)}
            <text x={n.x} y={Icon ? n.y + 12 : n.y} textAnchor="middle" dominantBaseline="central" fontSize={Icon ? 11 : 13} fontWeight={600} letterSpacing="-0.01em" fill={INK} style={TEXT}>
              {n.label}
            </text>
            {second(n.x, n.y + r + 16, "middle")}
          </>
        ) : (
          <>
            {Icon && <Icon x={n.x - 9} y={n.y - 9} width={18} height={18} size={18} strokeWidth={1.5} color={ink} aria-hidden />}
            <text x={n.x} y={n.y + r + 14} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={500} letterSpacing="-0.005em" fill={INK} style={TEXT}>
              {n.label}
            </text>
            {second(n.x, n.y + r + 28, "middle")}
          </>
        )}
      </>
    );
  } else {
    const rx = n.kind === "pill" ? n.h / 2 : 10;
    const pill = n.kind === "pill";
    const tileSize = pill ? 0 : 24;
    const tx = Icon ? (pill ? left + 32 : left + 12 + tileSize + 10) : n.x;
    const anchor = Icon ? "start" : "middle";
    body = (
      <>
        {state === "running" && (
          <rect data-breathe="" x={left - 4.5} y={top - 4.5} width={n.w + 9} height={n.h + 9} rx={rx + 4.5} stroke={tone} strokeOpacity={0.7} style={{ ...HAIR, opacity: 0.5 }} />
        )}
        <rect x={left} y={top + 2} width={n.w} height={n.h} rx={rx} fill={INK} fillOpacity={0.035} />
        <rect x={left} y={top} width={n.w} height={n.h} rx={rx} fill={FACE} stroke={edge} strokeOpacity={edgeOpacity} style={{ ...HAIR, transition: smooth }} />
        {/* A lip of light along the top edge. */}
        {!pill && <path d={`M ${left + rx} ${top + 0.75} H ${left + n.w - rx}`} stroke={INK} strokeOpacity={0.06} style={HAIR} />}
        {Icon && (pill ? <Icon x={left + 12} y={n.y - 7} width={14} height={14} size={14} strokeWidth={1.6} color={ink} aria-hidden /> : tile(left + 12 + tileSize / 2, n.y, tileSize, 14))}
        <text x={tx} y={two ? n.y - 7 : n.y} textAnchor={anchor} dominantBaseline="central" fontSize={pill ? 11.5 : 12} fontWeight={500} letterSpacing="-0.01em" fill={INK} style={TEXT}>
          {n.label}
        </text>
        {two && second(tx, n.y + 8.5, anchor)}
      </>
    );
  }

  return (
    <g data-node={n.id} data-state={state} style={style} onPointerEnter={() => onHover(n.id)}>
      {body}
    </g>
  );
}
