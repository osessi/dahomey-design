"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Initials, Mark } from "@/components/dahomey/refined/refined-ui";

export type Segment = {
  id: string;
  /** The tab: « Indépendants ». */
  label: string;
  title: string;
  text?: string;
  points?: string[];
  image: { src: string; alt: string };
  quote?: { text: string; name: string; role?: string };
  /** One real figure, shown on the picture. */
  stat?: { value: string; label: string };
};

/**
 * One offer, told to each audience in turn: a row of tabs (one per segment), and for the chosen
 * one a statement, three points, a quote from someone in that segment and a picture with one
 * figure. Tabs pattern: arrows, Home and End move between tabs; the panel fades in place
 * (still under prefers-reduced-motion).
 */
export function SegmentSpotlight({ segments, label = "Pour qui", className }: { segments: Segment[]; label?: string; className?: string }) {
  const [current, setCurrent] = React.useState(0);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const base = React.useId();
  const seg = segments[current];

  const onKey = (e: React.KeyboardEvent) => {
    const last = segments.length - 1;
    const next =
      e.key === "ArrowRight" ? (current + 1) % segments.length : e.key === "ArrowLeft" ? (current - 1 + segments.length) % segments.length : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setCurrent(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={cn("@container w-full", className)}>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] [scrollbar-width:none]">
        {segments.map((s, i) => {
          const on = i === current;
          return (
            <button
              key={s.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`${base}-t-${s.id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${base}-p-${s.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setCurrent(i)}
              className="group/tab relative flex h-11 shrink-0 items-center gap-2 rounded-t-md px-3 text-[14px] whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:text-foreground"
            >
              <span className="font-mono text-[10.5px] text-[var(--faint,var(--muted-foreground))] tabular-nums group-aria-selected/tab:text-primary">{String(i + 1).padStart(2, "0")}</span>
              {s.label}
              <span
                aria-hidden="true"
                className={cn("absolute inset-x-2 -bottom-px h-0.5 origin-left bg-primary transition-transform duration-300 motion-reduce:transition-none", on ? "scale-x-100" : "scale-x-0")}
              />
            </button>
          );
        })}
      </div>

      <div
        key={seg.id}
        id={`${base}-p-${seg.id}`}
        role="tabpanel"
        aria-labelledby={`${base}-t-${seg.id}`}
        className="grid gap-8 pt-8 motion-safe:animate-[seg-in_.45s_cubic-bezier(.2,.8,.2,1)] @min-[36rem]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @min-[36rem]:gap-12"
      >
        <style>{`@keyframes seg-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
        <div className="flex flex-col">
          <h3 className="text-[clamp(22px,3.4cqi,32px)] leading-[1.12] font-semibold tracking-[-0.03em] text-balance">{seg.title}</h3>
          {seg.text ? <p className="mt-4 max-w-[36rem] text-[15px] leading-relaxed text-muted-foreground">{seg.text}</p> : null}
          {seg.points?.length ? (
            <ul className="mt-6 grid gap-3">
              {seg.points.map((p) => (
                <li key={p} className="flex gap-3 text-[14.5px] leading-snug">
                  <Mark size={6} className="mt-[7px]" />
                  {p}
                </li>
              ))}
            </ul>
          ) : null}
          {seg.quote ? (
            <figure className="mt-8 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-6 @min-[36rem]:mt-auto">
              <blockquote className="text-[16px] leading-relaxed tracking-[-0.01em] text-balance">« {seg.quote.text} »</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <Initials name={seg.quote.name} size={32} />
                <span className="text-[13px]">
                  <span className="block font-semibold">{seg.quote.name}</span>
                  {seg.quote.role ? <span className="block text-muted-foreground">{seg.quote.role}</span> : null}
                </span>
              </figcaption>
            </figure>
          ) : null}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--surface-2,var(--muted))] @min-[36rem]:aspect-[4/5]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={seg.image.src} alt={seg.image.alt} className="absolute inset-0 size-full object-cover" />
          {seg.stat ? (
            <p className="absolute bottom-3 left-3 grid gap-0.5 rounded-xl bg-background px-4 py-3">
              <span className="text-[24px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{seg.stat.value}</span>
              <span className="text-[12px] text-muted-foreground">{seg.stat.label}</span>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
