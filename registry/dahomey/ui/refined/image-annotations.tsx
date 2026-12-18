"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type Annotation = {
  id: string;
  label: string;
  /** One of the `categories` keys. */
  category: string;
  /** The box, in percent of the image: x and y of the top-left corner, width, height. */
  box: { x: number; y: number; w: number; h: number };
  /** 0..1, shown as a percentage when given. */
  confidence?: number;
  note?: string;
};

export type AnnotationCategory = { label: string; /** A theme colour: var(--primary), var(--brand-2)… */ color: string };

const TEXT = {
  fr: { regions: "Zones repérées", legend: "Catégories", show: "Afficher", hide: "Masquer", confidence: "confiance", none: "Choisis une zone sur l'image ou dans la liste.", count: (n: number) => `${n} zone${n > 1 ? "s" : ""}` },
  en: { regions: "Detected regions", legend: "Categories", show: "Show", hide: "Hide", confidence: "confidence", none: "Pick a region on the image or in the list.", count: (n: number) => `${n} region${n > 1 ? "s" : ""}` },
};

/**
 * An image read by an analysis: boxes drawn over the photo by category, a legend whose chips
 * show and hide each category with its count, and the list of regions beside it. Pointing at or
 * focusing a box lights its row and the other way round; choosing one opens its details (label,
 * confidence, note). The boxes are buttons over the image and the list is the same set of
 * regions, so both are reachable by keyboard.
 */
export function ImageAnnotations({
  src,
  alt,
  annotations,
  categories,
  locale = "fr",
  className,
}: {
  src: string;
  alt: string;
  annotations: Annotation[];
  categories: Record<string, AnnotationCategory>;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const [hidden, setHidden] = React.useState<Set<string>>(new Set());
  const [hot, setHot] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<string | null>(annotations[0]?.id ?? null);
  const shown = annotations.filter((a) => !hidden.has(a.category));
  const sel = shown.find((a) => a.id === selected) ?? null;
  const pct = (n: number) => `${Math.round(n * 100)} %`;

  const toggle = (k: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  return (
    <div className={cn("@container grid gap-4 text-foreground", className)}>
      <div role="group" aria-label={t.legend} className="flex flex-wrap gap-1.5">
        {Object.entries(categories).map(([k, c]) => {
          const on = !hidden.has(k);
          const n = annotations.filter((a) => a.category === k).length;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(k)}
              className={cn("flex h-7 items-center gap-2 rounded-md px-2.5 text-[12.5px] transition-colors", on ? "bg-[var(--surface-2,var(--muted))] text-foreground" : "text-muted-foreground hover:text-foreground", FOCUS)}
            >
              <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: on ? c.color : "transparent", boxShadow: `inset 0 0 0 1.5px ${c.color}` }} />
              {c.label}
              <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 @[52rem]:grid-cols-[minmax(0,1fr)_17rem]">
        <figure className="relative overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="block h-auto w-full select-none" draggable={false} />
          <div className="absolute inset-0">
            {shown.map((a) => {
              const c = categories[a.category];
              const lit = hot === a.id || selected === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`${a.label}, ${c?.label ?? a.category}`}
                  aria-pressed={selected === a.id}
                  onClick={() => setSelected(a.id)}
                  onPointerEnter={() => setHot(a.id)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(a.id)}
                  onBlur={() => setHot(null)}
                  className="group/box absolute rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                  style={{
                    left: `${a.box.x}%`,
                    top: `${a.box.y}%`,
                    width: `${a.box.w}%`,
                    height: `${a.box.h}%`,
                    boxShadow: `inset 0 0 0 ${lit ? 2 : 1.5}px ${c?.color ?? "var(--primary)"}, 0 0 0 1px rgb(0 0 0 / 0.35)`,
                    background: lit ? `color-mix(in srgb, ${c?.color ?? "var(--primary)"} 16%, transparent)` : "transparent",
                    transition: "background-color 160ms",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={cn("pointer-events-none absolute left-[-1.5px] z-[1] flex items-center gap-1 rounded-[3px] bg-background px-1.5 py-0.5 text-left font-mono text-[10px] leading-tight font-medium whitespace-nowrap text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] transition-opacity", a.box.y < 8 ? "top-1 left-1" : "bottom-full mb-1", lit ? "opacity-100" : "opacity-0")}
                  >
                    <span className="size-1.5 shrink-0 rounded-[1px]" style={{ background: c?.color ?? "var(--primary)" }} />
                    <span>{a.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </figure>

        <div className="grid content-start gap-3">
          <div className="flex items-baseline justify-between">
            <h3 className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">{t.regions}</h3>
            <span aria-live="polite" className="font-mono text-[11px] text-muted-foreground">
              {t.count(shown.length)}
            </span>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
            {shown.map((a) => {
              const c = categories[a.category];
              const lit = hot === a.id || selected === a.id;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    aria-pressed={selected === a.id}
                    onClick={() => setSelected(a.id)}
                    onPointerEnter={() => setHot(a.id)}
                    onPointerLeave={() => setHot(null)}
                    onFocus={() => setHot(a.id)}
                    onBlur={() => setHot(null)}
                    className={cn("grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 px-3 py-2 text-left transition-colors", lit ? "bg-[var(--surface-2,var(--muted))]" : "bg-[var(--surface-1,var(--card))]", FOCUS, "focus-visible:ring-inset focus-visible:ring-offset-0")}
                  >
                    <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: c?.color }} />
                    <span className="truncate text-[13px]">{a.label}</span>
                    {a.confidence !== undefined ? <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{pct(a.confidence)}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
          <div aria-live="polite" className="rounded-lg bg-[var(--surface-1,var(--card))] p-3.5">
            {sel ? (
              <div className="grid gap-1.5">
                <p className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.06em] uppercase" style={{ color: categories[sel.category]?.color }}>
                  <span aria-hidden="true" className="size-2 rounded-[2px]" style={{ background: categories[sel.category]?.color }} />
                  {categories[sel.category]?.label}
                </p>
                <p className="text-[15px] font-semibold tracking-[-0.01em]">{sel.label}</p>
                {sel.confidence !== undefined ? (
                  <div className="grid gap-1">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {pct(sel.confidence)} {t.confidence}
                    </span>
                    <span aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                      <span className="block h-full rounded-full" style={{ width: pct(sel.confidence).replace(" ", ""), background: categories[sel.category]?.color }} />
                    </span>
                  </div>
                ) : null}
                {sel.note ? <p className="text-[13px] leading-relaxed text-muted-foreground">{sel.note}</p> : null}
              </div>
            ) : (
              <p className="text-[13px] text-muted-foreground">{t.none}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
