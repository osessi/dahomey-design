"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "@/components/dahomey/refined/refined-ui";

export type StepItem = { title: string; description?: string; /** A short note on the right: « 2 min », « Jour 1 ». */ meta?: string };

/**
 * A numbered list of steps whose rows turn over to the theme colour: a fill wipes in from the
 * left under the pointer and on keyboard focus, and stays on the chosen step. Each row is a
 * button (aria-current="step" on the chosen one); arrows, Home and End move between rows. The
 * chosen step's description opens under its title. Under prefers-reduced-motion the fill
 * appears without the wipe.
 */
export function StepList({
  items,
  value,
  defaultValue = 0,
  onValueChange,
  label = "Étapes",
  className,
}: {
  items: StepItem[];
  /** The chosen step (controlled). */
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  label?: string;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const choose = (i: number) => {
    if (value === undefined) setInner(i);
    onValueChange?.(i);
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const next = e.key === "ArrowDown" ? Math.min(last, i + 1) : e.key === "ArrowUp" ? Math.max(0, i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
  };

  return (
    <ol aria-label={label} className={cn("grid w-full gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-px", className)}>
      {items.map((item, i) => {
        const on = i === current;
        return (
          <li key={item.title} className="bg-[var(--surface-1,var(--card))] first:rounded-t-[11px] last:rounded-b-[11px]">
            <button
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              aria-current={on ? "step" : undefined}
              onClick={() => choose(i)}
              onKeyDown={(e) => onKey(e, i)}
              data-on={on ? "" : undefined}
              className="group/step relative grid w-full grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-x-3 overflow-hidden px-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset @container"
            >
              {/* The fill that turns the row over. */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 origin-left bg-primary transition-[scale] duration-[450ms] ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none",
                  on ? "scale-x-100" : "scale-x-0 group-hover/step:scale-x-100 group-focus-visible/step:scale-x-100",
                )}
              />
              <span
                className={cn(
                  "relative font-mono text-[12px] leading-6 tabular-nums transition-colors duration-300 motion-reduce:transition-none",
                  on ? "text-primary-foreground" : "text-[var(--faint,var(--muted-foreground))] group-hover/step:text-primary-foreground group-focus-visible/step:text-primary-foreground",
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative min-w-0">
                <span
                  className={cn(
                    "block text-[17px] leading-6 font-semibold tracking-[-0.02em] transition-colors duration-300 motion-reduce:transition-none",
                    on ? "text-primary-foreground" : "text-foreground group-hover/step:text-primary-foreground group-focus-visible/step:text-primary-foreground",
                  )}
                >
                  {item.title}
                </span>
                {item.description ? (
                  <span
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-[450ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <span className="overflow-hidden">
                      <span className="block pt-1.5 text-[13.5px] leading-relaxed text-primary-foreground">{item.description}</span>
                    </span>
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  "relative flex h-6 items-center gap-2 font-mono text-[11px] tracking-[0.04em] transition-colors duration-300 motion-reduce:transition-none",
                  on ? "text-primary-foreground" : "text-muted-foreground group-hover/step:text-primary-foreground group-focus-visible/step:text-primary-foreground",
                )}
              >
                {item.meta}
                <ArrowRight className={cn("size-3.5 transition-transform duration-300 motion-reduce:transition-none", on ? "rotate-90" : "-translate-x-1 group-hover/step:translate-x-0")} />
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
