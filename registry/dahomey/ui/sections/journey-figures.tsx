"use client";

import { type CSSProperties, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "@/components/dahomey/sections/section-ui";

/**
 * Animated figures for the steps of a journey section (« how it works »). Each is drawn in a
 * hairline frame with corner ticks and a mono caption strip, and runs on a clock that ticks only
 * while the figure is on screen, the tab visible and motion allowed; under reduced motion it
 * shows its final state. Two figures:
 * - FigureFilter: items flow along lanes across a check; those that pass land in the count, the
 *   others drop out with their reason.
 * - FigureGrowth: a graph that grows ring by ring around a centre; the stage tabs are real
 *   buttons that advance on their own and pause while pointed at or focused.
 */

function useInViewClock(ref: RefObject<Element | null>, period: number, still: number, paused = false) {
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotionPref();
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e?.isIntersecting ?? false), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  const active = visible && !reduced && !paused;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => !document.hidden && setStep((n) => n + 1), period);
    return () => window.clearInterval(id);
  }, [active, period]);
  return { step: reduced ? still : step, active, reduced };
}

/** The hairline frame of a figure: corner ticks, caption strip, live dot. */
export function FigureFrame({ index, caption, status, active = true, children, className, label }: { index: number; caption: string; status?: string; active?: boolean; children: ReactNode; className?: string; /** When set, the figure is exposed to assistive technology under this name. */ label?: string }) {
  return (
    <figure aria-hidden={label ? undefined : true} aria-label={label} data-active={active ? "" : undefined} className={cn("dh-jf relative flex h-full min-h-0 flex-col rounded-lg bg-[var(--surface-1,var(--card))]", className)}>
      {(["top-0 left-0 border-t border-l", "top-0 right-0 border-t border-r", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"] as const).map((at) => (
        <span key={at} aria-hidden="true" className={cn("pointer-events-none absolute size-2.5 border-[color-mix(in_srgb,var(--foreground)_45%,transparent)]", at)} />
      ))}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
        <span className="truncate">
          Fig. {String(index + 1).padStart(2, "0")} · {caption}
        </span>
        {status ? (
          <span className="flex shrink-0 items-center gap-1.5">
            <span className="dh-jf-live size-1.5 rounded-full bg-primary" />
            {status}
          </span>
        ) : null}
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      <style>{`.dh-jf[data-active] .dh-jf-live{animation:dh-jf-live 1.6s ease-in-out infinite}@keyframes dh-jf-live{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.dh-jf-live{animation:none!important}}`}</style>
    </figure>
  );
}

export type FilterItem = { title: string; meta: string; /** Null: it passes. A text: why it drops out. */ reject?: string | null; score?: string };

const LANES = 4;
const FLIGHT = 4;

/** Items flow across a check: passing ones land in the count, the others drop out. */
export function FigureFilter({
  items,
  index = 0,
  caption = "Entrées → sélection",
  status = "En cours",
  lanesLabel = "Entrées",
  checkLabel = "Contrôle",
  countLabel = "Retenus",
  base = 0,
  goal,
  period = 1300,
  className,
}: {
  items: FilterItem[];
  index?: number;
  caption?: string;
  status?: string;
  lanesLabel?: string;
  checkLabel?: string;
  countLabel?: string;
  /** Count before the first item lands. */
  base?: number;
  /** Total the count heads for: draws the bar. */
  goal?: number;
  period?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { step, active, reduced } = useInViewClock(ref, period, items.length + FLIGHT - 1);
  const at = (k: number) => items[k % items.length];
  const flying = reduced ? [step - 3, step - 2, step - 1, step].filter((k) => k >= 0) : Array.from({ length: FLIGHT + 1 }, (_, i) => step - FLIGHT + i).filter((k) => k >= 0);
  const landed: number[] = [];
  for (let k = 0; k <= step - FLIGHT; k++) if (!at(k).reject) landed.push(k);
  const count = base + landed.length;
  const recent = landed.slice(-3).reverse();

  return (
    <div ref={ref} className={cn("@container h-full", className)}>
      <FigureFrame index={index} caption={caption} status={status} active={active}>
        <div className="grid h-full grid-cols-1 gap-3 p-3.5 @lg:grid-cols-[minmax(0,1fr)_minmax(150px,0.42fr)]">
          <div className="relative flex min-h-[248px] flex-col">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
              <span>{lanesLabel}</span>
              <span>{checkLabel}</span>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute top-6 bottom-0 left-[58%] w-0 border-l border-dashed border-[color-mix(in_srgb,var(--foreground)_30%,transparent)]" />
            <div className="relative grid flex-1 grid-rows-4 gap-2">
              {Array.from({ length: LANES }, (_, lane) => (
                <div key={lane} className="border-b border-dashed border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] last:border-b-0" />
              ))}
              {flying.map((k) => {
                const item = at(k);
                const lane = k % LANES;
                const out = Boolean(item.reject);
                return (
                  <div
                    key={k}
                    className={cn("absolute left-0 flex w-[min(212px,78%)] items-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] px-2.5 py-1.5", !reduced && (out ? "dh-jf-out" : "dh-jf-in"))}
                    style={{ top: `calc(${lane} * 25% + 3px)`, ...(reduced ? { left: `${[2, 26, 44, 14][lane]}%` } : {}), "--period": `${period * FLIGHT}ms` } as CSSProperties}
                  >
                    <span className={cn("size-1.5 shrink-0 rounded-full", out ? "bg-muted-foreground/60" : "bg-primary")} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] leading-tight font-semibold">{item.title}</p>
                      <p className="mt-0.5 truncate text-[10.5px] leading-tight text-muted-foreground">{item.meta}</p>
                    </div>
                    {item.score ? <span className="font-mono text-[10.5px] tabular-nums">{item.score}</span> : null}
                    {out ? <span className={cn("absolute -top-2.5 -right-2 rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[10px] text-background", !reduced && "dh-jf-tag")}>{item.reject}</span> : null}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col overflow-hidden rounded-lg bg-[var(--surface-2,var(--muted))]">
            <div key={landed.length} className={cn("bg-primary p-3.5 text-primary-foreground", !reduced && landed.length > 0 && "dh-jf-land")}>
              <p className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase opacity-80">{countLabel}</p>
              <p className="mt-2 text-[40px] leading-none font-light tracking-[-0.04em] tabular-nums">{count.toLocaleString("fr-FR")}</p>
              {goal ? (
                <>
                  <p className="mt-1 text-[11.5px] font-medium opacity-80">sur {goal.toLocaleString("fr-FR")}</p>
                  <span className="mt-3 block h-1 overflow-hidden rounded-full bg-black/15">
                    <span className="block h-full rounded-full bg-current transition-[width] duration-700" style={{ width: `${Math.min(100, (count / goal) * 100)}%` }} />
                  </span>
                </>
              ) : null}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-3.5">
              <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Derniers</p>
              {recent.map((k) => (
                <div key={k} className={cn("flex items-center gap-2", !reduced && "dh-jf-pop")}>
                  <span aria-hidden="true" className="size-[5px] rotate-45 bg-primary" />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium">{at(k).title}</span>
                  {at(k).score ? <span className="font-mono text-[11px] tabular-nums">{at(k).score}</span> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </FigureFrame>
      <style>{`
.dh-jf-in{animation:dh-jf-in var(--period) cubic-bezier(.45,.05,.4,1) both}
.dh-jf-out{animation:dh-jf-out var(--period) cubic-bezier(.45,.05,.4,1) both}
@keyframes dh-jf-in{0%{opacity:0;transform:translateX(-30px)}10%{opacity:1;transform:translateX(0)}55%{transform:translateX(40%)}88%{opacity:1}100%{opacity:0;transform:translateX(130%)}}
@keyframes dh-jf-out{0%{opacity:0;transform:translateX(-30px)}10%{opacity:1;transform:translateX(0)}52%{opacity:1;transform:translateX(38%)}70%{opacity:0;transform:translateX(40%) translateY(16px) rotate(4deg)}100%{opacity:0;transform:translateX(40%) translateY(16px)}}
.dh-jf-tag{animation:dh-jf-tag var(--period) ease both}@keyframes dh-jf-tag{0%,40%{opacity:0;transform:translateY(-2px)}48%,62%{opacity:1;transform:none}72%,100%{opacity:0}}
.dh-jf-land{animation:dh-jf-land .5s cubic-bezier(.2,1.4,.4,1)}@keyframes dh-jf-land{from{transform:scale(.97)}}
.dh-jf-pop{animation:dh-jf-pop .4s cubic-bezier(.2,.8,.2,1) both}@keyframes dh-jf-pop{from{opacity:0;transform:translateY(6px)}}
`}</style>
    </div>
  );
}

export type GrowthStage = { label: string; nodes: { label: string; /** false: tried and dropped. */ kept?: boolean }[] };

const W = 600;
const H = 260;

/** Places each stage's nodes on its own ellipse around the centre, tied to the nearest inner node. */
export function growthLayout(stages: GrowthStage[]) {
  const out: { x: number; y: number; stage: number; label: string; kept: boolean; parent: { x: number; y: number } }[] = [];
  stages.forEach((s, si) => {
    const rx = 96 + si * (176 / Math.max(stages.length - 1, 1));
    const ry = rx * 0.44;
    s.nodes.forEach((n, i) => {
      const a = (i / s.nodes.length) * Math.PI * 2 + si * 0.37;
      const x = W / 2 + rx * Math.cos(a);
      const y = H / 2 + ry * Math.sin(a);
      const inner = out.filter((o) => o.stage === si - 1 && o.kept);
      const parent = inner.length ? inner.reduce((b, o) => (Math.hypot(o.x - x, o.y - y) < Math.hypot(b.x - x, b.y - y) ? o : b)) : { x: W / 2, y: H / 2 };
      out.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, stage: si, label: n.label, kept: n.kept !== false, parent: { x: parent.x, y: parent.y } });
    });
  });
  return out;
}

/** A graph that grows ring by ring around a centre, one stage per tab. */
export function FigureGrowth({ stages, center = "", index = 0, caption = "Croissance", status = "En direct", period = 1600, className }: { stages: GrowthStage[]; center?: string; index?: number; caption?: string; status?: string; period?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  const { step, active, reduced } = useInViewClock(ref, period, stages.length - 1, paused);
  const at = reduced ? (picked ?? stages.length - 1) : (step + offset) % stages.length;
  const nodes = growthLayout(stages);
  const shown = nodes.filter((n) => n.stage <= at);
  const kept = shown.filter((n) => n.kept).length;

  return (
    <div ref={ref} className={cn("h-full", className)} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <FigureFrame index={index} caption={caption} status={status} active={active && !paused} label={`${caption} : ${stages[at].label}, ${kept} éléments`}>
        <div className="flex h-full flex-col gap-2 p-3.5">
          <div role="tablist" aria-label="Étapes" className="flex flex-wrap gap-1">
            {stages.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                aria-selected={i === at}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                onClick={() => {
                  setPicked(i);
                  setOffset((o) => o + i - at);
                }}
                className={cn("h-7 rounded-md px-2.5 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", i === at ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground")}
              >
                {s.label}
              </button>
            ))}
            <span className="ml-auto self-center font-mono text-[11px] text-muted-foreground tabular-nums">{kept} éléments</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="min-h-[200px] w-full flex-1" aria-hidden="true">
            {stages.map((_, si) => {
              const rx = 96 + si * (176 / Math.max(stages.length - 1, 1));
              return <ellipse key={si} cx={W / 2} cy={H / 2} rx={rx} ry={rx * 0.44} fill="none" stroke="currentColor" strokeOpacity={si <= at ? 0.14 : 0.05} strokeDasharray="2 4" className="transition-[stroke-opacity] duration-500" />;
            })}
            {nodes.map((n, i) => (
              <line key={`l${i}`} x1={n.parent.x} y1={n.parent.y} x2={n.x} y2={n.y} stroke={n.kept ? "var(--primary)" : "currentColor"} strokeOpacity={n.stage <= at ? (n.kept ? 0.55 : 0.18) : 0} strokeWidth={n.kept ? 1.2 : 0.8} strokeDasharray={n.kept ? undefined : "3 3"} className="transition-[stroke-opacity] duration-500" />
            ))}
            {nodes.map((n, i) => (
              <g key={`n${i}`} className="transition-[opacity,transform] duration-500" style={{ opacity: n.stage <= at ? 1 : 0, transform: n.stage <= at ? "none" : "scale(.6)", transformOrigin: `${n.x}px ${n.y}px`, transitionDelay: reduced ? "0ms" : `${(i % 7) * 40}ms` }}>
                <circle cx={n.x} cy={n.y} r={n.kept ? 5 : 3.5} fill={n.kept ? "var(--primary)" : "var(--background)"} stroke={n.kept ? "none" : "currentColor"} strokeOpacity={0.45} />
                <title>{n.label}</title>
              </g>
            ))}
            <circle cx={W / 2} cy={H / 2} r={20} fill="var(--foreground)" />
            <text x={W / 2} y={H / 2 + 4} textAnchor="middle" className="fill-[var(--background)] font-mono text-[11px] font-semibold">
              {center}
            </text>
          </svg>
          <div className="flex items-center gap-4 font-mono text-[10.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary" />
              Gardé
            </span>
            {nodes.some((n) => !n.kept) ? (
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full border border-current" />
                Écarté
              </span>
            ) : null}
          </div>
        </div>
      </FigureFrame>
    </div>
  );
}
