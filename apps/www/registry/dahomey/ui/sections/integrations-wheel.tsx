"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Two rings lying on a tilted plane around your mark, turning slowly in opposite directions.
 * Each tile is projected from its angle: the near side (bottom) bigger, sharper and drawn over the
 * mark, the far side smaller, dimmer and behind it. Positions are written to the DOM each frame
 * (no React render per frame); the loop pauses off screen and in a hidden tab, and never starts
 * under prefers-reduced-motion. Pointing at a category in the list (mouse or keyboard) keeps its
 * tiles in colour and brings them forward, greys the others and slows the wheel so they can be read.
 */

export type WheelItem = { id: string; label: string; category: string; icon: ReactNode };
export type WheelCategory = { id: string; label: string; line?: string; meta?: string };

const VIEW_W = 100;
const VIEW_H = 82;
/** ry / rx: how flat the rings look. */
const TILT = 0.52;
const OUTER = { radius: 0.45, period: 78, direction: 1, offset: Math.PI / 2 };
const INNER = { radius: 0.29, period: 56, direction: -1, offset: Math.PI / 2 + 0.6 };

/** 0 at the far edge of a ring, 1 at the near edge. */
export const depthOf = (angle: number) => (Math.sin(angle) + 1) / 2;
const round = (v: number) => Math.round(v * 1000) / 1000;

const TICKS = Array.from({ length: 72 }, (_, i) => {
  const angle = (i / 72) * Math.PI * 2;
  const rx = OUTER.radius * VIEW_W;
  const depth = depthOf(angle);
  return { x: round(VIEW_W / 2 + rx * Math.cos(angle)), y: round(VIEW_H / 2 + rx * TILT * Math.sin(angle)), r: round((i % 6 === 0 ? 0.42 : 0.2) * (0.55 + 0.6 * depth)), o: round(0.18 + 0.5 * depth) };
});

/** Splits the tiles over the two rings: the outer one takes the larger share. */
export function splitRings<T>(items: T[]): [T[], T[]] {
  const outer = Math.ceil(items.length * 0.58);
  return [items.slice(0, outer), items.slice(outer)];
}

export function IntegrationsWheel({ items, active = null, center, label = "Intégrations", className }: { items: WheelItem[]; active?: string | null; center: ReactNode; label?: string; className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  const [outer, inner] = splitRings(items);
  const rings = [
    { ...OUTER, items: outer },
    { ...INNER, items: inner },
  ];
  const countKey = `${outer.length}-${inner.length}`;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = el.clientWidth;
    let angles = rings.map((r) => r.offset);
    let speed = 1;
    const place = () => {
      const height = width * (VIEW_H / VIEW_W);
      const tile = Math.min(64, Math.max(38, width * 0.115));
      let n = 0;
      rings.forEach((ring, r) => {
        const rx = ring.radius * width;
        ring.items.forEach((_, i) => {
          const node = refs.current[n++];
          if (!node) return;
          const angle = angles[r] + (i / ring.items.length) * Math.PI * 2;
          const depth = depthOf(angle);
          const x = width / 2 + rx * Math.cos(angle) - tile / 2;
          const y = height / 2 + rx * TILT * Math.sin(angle) - tile / 2;
          node.style.width = node.style.height = `${tile}px`;
          node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(0.6 + 0.4 * depth).toFixed(3)})`;
          node.style.setProperty("--depth", depth.toFixed(3));
          node.style.zIndex = String(Math.sin(angle) >= 0 ? 60 + Math.round(depth * 30) : 10 + Math.round(depth * 30));
        });
      });
    };
    const resize = new ResizeObserver(() => {
      width = el.clientWidth;
      place();
    });
    resize.observe(el);
    place();
    if (reduced) return () => resize.disconnect();
    let visible = false;
    const seen = new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? false));
    seen.observe(el);
    let frame = 0;
    let last = -1;
    const tick = (now: number) => {
      if (last < 0) last = now;
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (visible && !document.hidden) {
        speed += ((activeRef.current === null ? 1 : 0.22) - speed) * Math.min(1, dt * 2.5);
        angles = angles.map((a, r) => a + rings[r].direction * speed * dt * ((Math.PI * 2) / rings[r].period));
        place();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, [countKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const all = [...outer, ...inner];
  return (
    <div ref={stage} role="img" aria-label={`${label} : ${items.map((i) => i.label).join(", ")}`} className={cn("relative aspect-[100/82] w-full", className)}>
      <svg aria-hidden="true" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="absolute inset-0 size-full overflow-visible text-foreground" preserveAspectRatio="xMidYMid meet">
        {TICKS.map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="currentColor" opacity={t.o} />
        ))}
        <ellipse cx={VIEW_W / 2} cy={VIEW_H / 2} rx={round(INNER.radius * VIEW_W)} ry={round(INNER.radius * VIEW_W * TILT)} fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.18" />
        <ellipse cx={VIEW_W / 2} cy={VIEW_H / 2} rx={round(OUTER.radius * VIEW_W)} ry={round(OUTER.radius * VIEW_W * TILT)} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.14" />
        <line x1={VIEW_W / 2} y1={6} x2={VIEW_W / 2} y2={VIEW_H - 6} stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.14" strokeDasharray="0.6 1" />
      </svg>
      {all.map((item, i) => {
        const state = active === null ? "idle" : item.category === active ? "on" : "dim";
        return (
          <div
            key={item.id}
            ref={(node) => {
              refs.current[i] = node;
            }}
            data-state={state}
            className="dh-iw-item absolute top-0 left-0"
            style={{ "--depth": 1 } as CSSProperties}
          >
            <div className="dh-iw-tile grid size-full place-items-center rounded-[26%] bg-[var(--surface-2,var(--muted))] text-foreground [&_svg]:size-[46%]">{item.icon}</div>
          </div>
        );
      })}
      <div className="absolute top-1/2 left-1/2 z-50 grid aspect-square w-[15%] -translate-x-1/2 -translate-y-[56%] place-items-center rounded-[24%] bg-primary text-primary-foreground [&_svg]:size-[46%]">
        {center}
      </div>
      <style>{`.dh-iw-item{will-change:transform;opacity:calc(.45 + .55*var(--depth,1));filter:blur(calc((1 - var(--depth,1))*.7px))}.dh-iw-tile{transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .35s,filter .35s,background-color .35s,color .35s}.dh-iw-item[data-state=dim] .dh-iw-tile{filter:grayscale(1);opacity:.35;transform:scale(.9)}.dh-iw-item[data-state=on] .dh-iw-tile{transform:scale(1.14) translateY(-4px);background:var(--foreground);color:var(--background)}@media (prefers-reduced-motion:reduce){.dh-iw-tile{transition:none}}`}</style>
    </div>
  );
}

/**
 * The wheel beside its category list: pointing at a row (hover, focus) lights its tiles. The
 * list carries the information; the wheel only illustrates it.
 */
export function IntegrationsShowcase({ items, categories, center, title, className }: { items: WheelItem[]; categories: WheelCategory[]; center: ReactNode; title?: string; className?: string }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className={cn("@container w-full", className)} data-testid="integrations-wheel">
      <div className="grid items-center gap-8 @3xl:grid-cols-[1.1fr_0.9fr]">
        <IntegrationsWheel items={items} active={active} center={center} label={title} />
        <ul className="grid gap-1" onPointerLeave={() => setActive(null)}>
          {categories.map((c) => {
            const on = active === c.id;
            const count = items.filter((i) => i.category === c.id).length;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onPointerEnter={() => setActive(c.id)}
                  onFocus={() => setActive(c.id)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(on ? null : c.id)}
                  className={cn(
                    "grid w-full gap-0.5 rounded-lg px-4 py-3 text-left transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none",
                    on ? "bg-primary text-primary-foreground" : "bg-transparent hover:bg-[var(--surface-1,var(--card))]",
                  )}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-semibold tracking-[-0.01em]">{c.label}</span>
                    <span className={cn("font-mono text-[11px] tabular-nums", on ? "opacity-80" : "text-muted-foreground")}>{c.meta ?? count}</span>
                  </span>
                  {c.line ? <span className={cn("text-[13px] leading-snug", on ? "opacity-85" : "text-muted-foreground")}>{c.line}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
