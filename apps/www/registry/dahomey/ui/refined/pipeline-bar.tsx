"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { segmentShares } from "@/components/dahomey/refined/kit-core";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type PipelineStage = { id: string; label: string; count: number; hint?: string };

const TEXT = {
  fr: { total: "au total", filter: "Filtrer par étape", all: "Toutes les étapes", of: "sur" },
  en: { total: "in all", filter: "Filter by stage", all: "All stages", of: "of" },
};

/**
 * Where a set of files stands, as one segmented bar: one segment per stage, as wide as its share
 * (a stage with any file stays wide enough to read and to click), in steps of the theme colour
 * from light to deep. Each segment is a toggle button that filters the list below; the legend
 * under the bar repeats labels and counts so nothing depends on colour alone.
 */
export function PipelineBar({
  stages,
  value,
  defaultValue = null,
  onValueChange,
  label,
  locale = "fr",
  className,
}: {
  stages: PipelineStage[];
  /** The filtered stage (controlled), or null for all. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (stage: string | null) => void;
  /** What is counted: « 48 dossiers ». */
  label?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [inner, setInner] = React.useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : inner;
  const set = (v: string | null) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  const shares = segmentShares(stages.map((s) => s.count));
  const total = stages.reduce((a, s) => a + s.count, 0);
  const tone = (i: number) => `color-mix(in oklab, var(--primary) ${Math.round(28 + (72 * i) / Math.max(1, stages.length - 1))}%, var(--surface-2, #e6e4dc))`;
  const ink = (i: number) => (i / Math.max(1, stages.length - 1) > 0.5 ? "var(--primary-foreground)" : "var(--foreground)");

  return (
    <div className={cn("grid gap-3 text-foreground", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">
          <span className="text-[20px] font-semibold tracking-[-0.02em] text-foreground tabular-nums">{total}</span> {label ?? t.total}
        </p>
        {selected ? (
          <button type="button" onClick={() => set(null)} className={cn("rounded-md px-2 py-1 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase hover:text-foreground", FOCUS)}>
            {t.all}
          </button>
        ) : null}
      </div>
      <div role="group" aria-label={t.filter} className="flex h-10 gap-[3px]">
        {stages.map((s, i) => {
          const on = selected === s.id;
          const dim = selected !== null && !on;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              aria-label={`${s.label} : ${s.count} ${t.of} ${total}`}
              title={s.hint ?? s.label}
              onClick={() => set(on ? null : s.id)}
              className={cn(
                "relative min-w-0 overflow-hidden px-2 text-left transition-[opacity,flex-basis] duration-300 first:rounded-l-md last:rounded-r-md motion-reduce:transition-none",
                dim && "opacity-35 hover:opacity-70",
                FOCUS,
              )}
              style={{ flexBasis: `${shares[i]}%`, flexGrow: 0, flexShrink: 1, backgroundColor: s.count ? tone(i) : "color-mix(in srgb, var(--foreground) 6%, transparent)", color: ink(i) }}
            >
              <span aria-hidden="true" className="block truncate font-mono text-[12px] font-semibold tabular-nums">
                {s.count}
              </span>
              {on ? <span aria-hidden="true" className="absolute inset-x-1.5 bottom-1 h-[2px] rounded-full bg-current" /> : null}
            </button>
          );
        })}
      </div>
      <ul aria-hidden="true" className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:flex sm:flex-wrap">
        {stages.map((s, i) => (
          <li key={s.id} className={cn("flex items-center gap-2 text-[12px]", selected !== null && selected !== s.id && "text-muted-foreground")}>
            <span className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: tone(i) }} />
            <span className="truncate">{s.label}</span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{s.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
