"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { countAt } from "@/components/dahomey/refined/refined-screens-core";
import { useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type Fact = {
  /** A number counts up when the grid comes into view; a string shows as it is. */
  value: number | string;
  /** Digits after the decimal point, for a number. */
  decimals?: number;
  prefix?: string;
  unit?: string;
  label: string;
  detail?: string;
  /** Where the figure comes from, in small print. */
  source?: string;
  /** Something that runs without a break: the cell shows a beating mark and `liveLabel`. */
  live?: boolean;
};

/**
 * A grid of facts and always-on capabilities: each cell holds an index, a figure (numbers count
 * up once, when the grid comes into view), what it means, and where it comes from. Cells that run
 * without a break carry a small beating mark. Hairlines between the cells, no boxes. The figures
 * are written in full for assistive tech from the start.
 */
export function FactGrid({
  facts,
  columns = 3,
  liveLabel = "En continu",
  locale = "fr",
  className,
}: {
  facts: Fact[];
  /** Columns on wide containers; the grid steps down to 2 then 1. */
  columns?: 2 | 3 | 4;
  liveLabel?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const root = React.useRef<HTMLUListElement>(null);
  const seen = useOnScreen(root, 0.25);
  const reduced = useReducedMotionPref();
  const [progress, setProgress] = React.useState(0);
  const done = React.useRef(false);

  React.useEffect(() => {
    if (!seen || done.current) return;
    done.current = true;
    if (reduced) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1400);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduced]);

  const fmt = (n: number, d = 0) => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const cols = columns === 4 ? "@[56rem]:grid-cols-4" : columns === 2 ? "" : "@[56rem]:grid-cols-3";

  return (
    <div className={cn("@container [--dh-fact-line:color-mix(in_srgb,var(--foreground)_10%,transparent)]", className)}>
      <ul ref={root} className={cn("grid overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] @[34rem]:grid-cols-2", cols)}>
        {facts.map((f, i) => {
          const full = typeof f.value === "number" ? `${f.prefix ?? ""}${fmt(f.value, f.decimals)}${f.unit ? ` ${f.unit}` : ""}` : f.value;
          const shown = typeof f.value === "number" ? fmt(countAt(f.value, progress, f.decimals ?? 0), f.decimals) : f.value;
          return (
            <li key={f.label} className="group/fact relative flex flex-col gap-6 p-5 shadow-[1px_0_0_var(--dh-fact-line),0_1px_0_var(--dh-fact-line)] @[34rem]:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[var(--faint,var(--muted-foreground))] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {f.live ? (
                  <span className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
                    <span aria-hidden="true" className="relative grid size-2 place-items-center">
                      <span className="absolute size-2 rotate-45 bg-primary motion-safe:animate-[dh-fact-beat_1.6s_ease-out_infinite]" />
                      <span className="size-1.5 rotate-45 bg-primary" />
                    </span>
                    {liveLabel}
                  </span>
                ) : null}
              </div>
              <div className="grid gap-2">
                <p className="flex items-baseline gap-1.5 text-[clamp(2rem,6cqi,2.75rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                  <span className="sr-only">{full}</span>
                  <span aria-hidden="true">
                    {f.prefix}
                    {shown}
                  </span>
                  {f.unit ? (
                    <span aria-hidden="true" className="text-[15px] font-medium tracking-normal text-muted-foreground">
                      {f.unit}
                    </span>
                  ) : null}
                </p>
                <p className="text-[14.5px] font-semibold tracking-[-0.01em]">{f.label}</p>
                {f.detail ? <p className="text-[13.5px] leading-relaxed text-muted-foreground">{f.detail}</p> : null}
              </div>
              {f.source ? <p className="mt-auto border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] pt-3 font-mono text-[10.5px] leading-relaxed text-[var(--faint,var(--muted-foreground))]">{f.source}</p> : null}
            </li>
          );
        })}
      </ul>
      <style>{`@keyframes dh-fact-beat{0%{transform:rotate(45deg) scale(1);opacity:.55}70%,100%{transform:rotate(45deg) scale(2.6);opacity:0}}`}</style>
    </div>
  );
}
