"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Rosette, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type FunnelMark = { name: string; icon: React.ReactNode };
export type FunnelLane = { label: string; marks: FunnelMark[] };

type Pt = { x: number; y: number };

/**
 * Where everything sits in the stage, in stage px: across (lanes on the left, the target on the
 * right) or down (lanes on top, the target below). Pure, so the layout is tested on its own.
 */
export function funnelGeometry(lanes: number, across: boolean) {
  const n = Math.max(1, lanes);
  if (across) {
    const w = 760;
    const h = Math.max(300, n * 104);
    const neck: Pt = { x: 448, y: h / 2 };
    const starts = Array.from({ length: n }, (_, i) => ({ x: 176, y: ((i + 0.5) * h) / n }));
    const paths = starts.map((s) => `M${s.x} ${s.y} C${s.x + 130} ${s.y} ${neck.x - 130} ${neck.y} ${neck.x} ${neck.y} L${neck.x + 40} ${neck.y}`);
    return { w, h, across, starts, neck, paths, target: { x: neck.x + 40, y: h / 2 - 84, w: w - neck.x - 40, h: 168 } };
  }
  const w = 360;
  const h = 580;
  const neck: Pt = { x: w / 2, y: 384 };
  const starts = Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) * w) / n, y: 92 }));
  const paths = starts.map((s) => `M${s.x} ${s.y} C${s.x} ${s.y + 140} ${neck.x} ${neck.y - 150} ${neck.x} ${neck.y} L${neck.x} ${neck.y + 28}`);
  return { w, h, across, starts, neck, paths, target: { x: 24, y: neck.y + 28, w: w - 48, h: h - neck.y - 28 } };
}

/** The travel schedule: one particle per mark, `spacing` ms apart, each trip `travel` ms long. */
export function funnelSchedule(count: number, spacing = 640, travel = 3200) {
  const cycle = Math.max(count * spacing, travel + spacing);
  return { cycle, travel, delays: Array.from({ length: count }, (_, i) => i * spacing), share: travel / cycle };
}

/**
 * Many tools, one place: each lane gathers the tools of one job, and their marks travel along
 * hairlines that narrow into a single card, one after the other, while the card names the last
 * one to arrive. The stage is laid out across from 620 px of container and down below, then
 * scaled to fit. Decorative motion: the lanes are read as lists, the card as text. Paused off
 * screen; under prefers-reduced-motion the marks stay in their lanes.
 */
export function ToolFunnel({
  lanes,
  target,
  arrivedLabel = "Rangé à l'instant",
  countLabel = (tools: number, jobs: number) => `${tools} outils, ${jobs} usages : un seul espace`,
  className,
}: {
  lanes: FunnelLane[];
  /** The one place everything lands in. */
  target: { name: string; caption?: string; icon?: React.ReactNode };
  arrivedLabel?: string;
  countLabel?: (tools: number, jobs: number) => string;
  className?: string;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const reduced = useReducedMotionPref();
  const visible = useOnScreen(box, 0.15);

  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const across = width === 0 || width >= 620;
  const g = funnelGeometry(lanes.length, across);
  const scale = width ? Math.min(1, width / g.w) : 1;
  const particles = React.useMemo(() => lanes.flatMap((lane, l) => lane.marks.map((mark, m) => ({ key: `${l}-${m}`, lane: l, mark }))), [lanes]);
  const order = React.useMemo(() => interleave(lanes.map((lane, l) => lane.marks.map((_, m) => `${l}-${m}`))), [lanes]);
  const plan = React.useMemo(() => funnelSchedule(particles.length), [particles.length]);
  const [arrived, setArrived] = React.useState(-1);
  const running = visible && !reduced;

  // Drive every travelling mark with the Web Animations API, on one shared clock.
  React.useEffect(() => {
    const el = stage.current;
    if (!el || reduced || typeof el.animate !== "function") return;
    const anims: Animation[] = [];
    el.querySelectorAll<HTMLElement>("[data-particle]").forEach((node) => {
      const index = order.indexOf(node.dataset.particle!);
      const s = plan.share;
      anims.push(
        node.animate(
          [
            { offset: 0, offsetDistance: "0%", opacity: 0, transform: "scale(0.7)" },
            { offset: s * 0.08, offsetDistance: "6%", opacity: 1, transform: "scale(1)" },
            { offset: s * 0.9, offsetDistance: "92%", opacity: 1, transform: "scale(1)" },
            { offset: s, offsetDistance: "100%", opacity: 0, transform: "scale(0.5)" },
            { offset: 1, offsetDistance: "100%", opacity: 0, transform: "scale(0.5)" },
          ],
          { duration: plan.cycle, delay: plan.delays[index] ?? 0, iterations: Infinity, easing: "linear", fill: "both" },
        ),
      );
    });
    return () => anims.forEach((a) => a.cancel());
  }, [order, plan, reduced, across]);

  React.useEffect(() => {
    const el = stage.current;
    if (!el || typeof el.getAnimations !== "function") return;
    el.getAnimations({ subtree: true }).forEach((a) => (running ? a.play() : a.pause()));
  }, [running, across]);

  // Name the last arrival: a particle lands `travel` ms after it leaves.
  React.useEffect(() => {
    if (!running || !order.length) return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const t = performance.now() - t0 - plan.travel;
      if (t < 0) return;
      setArrived(Math.floor(t / (plan.cycle / Math.max(1, order.length))) % order.length);
    }, 200);
    return () => window.clearInterval(id);
  }, [running, order.length, plan.cycle, plan.travel]);

  const last = arrived >= 0 ? particles.find((p) => p.key === order[arrived]) : undefined;
  const tools = particles.length;

  return (
    <div ref={box} className={cn("w-full", className)}>
      <div className="relative mx-auto overflow-hidden" style={{ width: g.w * scale, height: g.h * scale }}>
        <div ref={stage} className="absolute top-0 left-0 origin-top-left" style={{ width: g.w, height: g.h, transform: scale < 1 ? `scale(${scale})` : undefined }}>
          <svg aria-hidden="true" width={g.w} height={g.h} className="absolute inset-0 overflow-visible">
            {g.paths.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="color-mix(in srgb, var(--foreground) 16%, transparent)" strokeWidth={1} strokeDasharray="3 5" />
            ))}
            <circle cx={g.neck.x} cy={g.neck.y} r={4} fill="var(--background)" stroke="var(--primary)" strokeWidth={1.5} />
          </svg>

          {lanes.map((lane, l) => {
            const s = g.starts[l];
            return (
              <div
                key={lane.label}
                className={cn("absolute grid gap-2", g.across ? "w-[164px] -translate-y-1/2 justify-items-end" : "w-[110px] -translate-x-1/2 justify-items-center")}
                style={g.across ? { left: 0, top: s.y } : { left: s.x, top: 4 }}
              >
                <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{lane.label}</p>
                <ul aria-label={lane.label} className="flex flex-wrap gap-1.5">
                  {lane.marks.map((m) => (
                    <li key={m.name} title={m.name} className="grid size-8 place-items-center rounded-lg bg-[var(--surface-2,var(--muted))] text-muted-foreground [&_svg]:size-4">
                      {m.icon}
                      <span className="sr-only">{m.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {!reduced
            ? particles.map((p) => (
                <span
                  key={p.key}
                  aria-hidden="true"
                  data-particle={p.key}
                  className="absolute top-0 left-0 grid size-7 place-items-center rounded-lg bg-[var(--surface-1,var(--card))] text-foreground opacity-0 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] [&_svg]:size-3.5"
                  style={{ offsetPath: `path("${g.paths[p.lane]}")`, offsetRotate: "0deg", offsetAnchor: "center" } as React.CSSProperties}
                >
                  {p.mark.icon}
                </span>
              ))
            : null}

          <div
            className="absolute grid content-center gap-3 rounded-xl bg-[var(--surface-1,var(--card))] p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]"
            style={{ left: g.target.x, top: g.target.y, width: g.target.w, height: g.target.h }}
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground [&_svg]:size-4.5">{target.icon ?? <Rosette size={18} color="var(--primary-foreground)" />}</span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">{target.name}</span>
                {target.caption ? <span className="block truncate text-[12px] text-muted-foreground">{target.caption}</span> : null}
              </span>
            </div>
            <p className="text-[12px] leading-snug text-muted-foreground">{countLabel(tools, lanes.length)}</p>
            <p aria-hidden="true" className="flex h-6 items-center gap-2 rounded-md bg-[var(--surface-2,var(--muted))] px-2 font-mono text-[10.5px] text-muted-foreground">
              <Rosette size={12} />
              <span className="truncate">
                {arrivedLabel} : <span className="text-foreground">{last?.mark.name ?? particles[particles.length - 1]?.mark.name}</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Takes one from each list in turn: a, b, c, a, b, c… so the lanes send one after the other. */
export function interleave<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const longest = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < longest; i++) for (const l of lists) if (i < l.length) out.push(l[i]);
  return out;
}
