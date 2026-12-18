"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Rosette } from "@/components/dahomey/refined/refined-ui";

export type ChoiceOption = {
  value: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  /** A short word in the corner: « Conseillé ». */
  badge?: string;
  disabled?: boolean;
};

/** The selection after a click: one value (radio), or the value added or removed (checkbox). */
export function nextChoice(current: string[], value: string, multiple: boolean): string[] {
  if (!multiple) return [value];
  return current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
}

/**
 * Big choices as cards: an icon tile, a title, a line, an optional badge. One choice (radios)
 * or several (checkboxes), real inputs underneath, so the arrows, Space and forms work as they
 * should. The chosen card takes the theme outline and the rosette.
 */
export function ChoiceCards({
  options,
  legend,
  hint,
  multiple = false,
  value,
  defaultValue = [],
  onValueChange,
  name,
  columns = 3,
  className,
}: {
  options: ChoiceOption[];
  /** The question, as the group's legend. */
  legend: string;
  hint?: string;
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The field name, for forms. */
  name?: string;
  /** Columns from 40rem of container. */
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const chosen = value ?? inner;
  const auto = React.useId();
  const field = name ?? auto;

  const change = (v: string) => {
    const next = nextChoice(chosen, v, multiple);
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <fieldset className={cn("@container w-full min-w-0", className)}>
      <legend className="text-[15px] font-semibold tracking-[-0.01em]">{legend}</legend>
      {hint ? <p className="mt-1 text-[13px] text-muted-foreground">{hint}</p> : null}
      <div
        className={cn(
          "mt-4 grid gap-2.5",
          columns === 2 ? "@min-[40rem]:grid-cols-2" : columns === 3 ? "@min-[30rem]:grid-cols-2 @min-[40rem]:grid-cols-3" : "@min-[30rem]:grid-cols-2 @min-[40rem]:grid-cols-4",
        )}
      >
        {options.map((o) => {
          const on = chosen.includes(o.value);
          return (
            <label
              key={o.value}
              className={cn(
                "group/choice relative grid cursor-pointer content-start gap-3 rounded-xl bg-[var(--surface-1,var(--card))] p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] transition-[box-shadow,background-color] duration-200 hover:bg-[var(--surface-2,var(--muted))] has-checked:shadow-[inset_0_0_0_1.5px_var(--primary)] has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background has-disabled:cursor-not-allowed has-disabled:opacity-50 motion-reduce:transition-none",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={field}
                value={o.value}
                checked={on}
                disabled={o.disabled}
                onChange={() => change(o.value)}
                aria-describedby={o.description ? `${field}-${o.value}-d` : undefined}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-3">
                {o.icon ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-10 place-items-center rounded-lg transition-colors duration-200 motion-reduce:transition-none [&_svg]:size-5",
                      on ? "bg-primary text-primary-foreground" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground group-hover/choice:text-foreground",
                    )}
                  >
                    {o.icon}
                  </span>
                ) : (
                  <span />
                )}
                <span className="flex items-center gap-2">
                  {o.badge ? <span className="rounded-full bg-[var(--surface-2,var(--muted))] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">{o.badge}</span> : null}
                  <span aria-hidden="true" className={cn("grid size-5 place-items-center transition-[opacity,scale] duration-200 motion-reduce:transition-none", on ? "scale-100 opacity-100" : "scale-75 opacity-0")}>
                    <Rosette size={20} />
                  </span>
                </span>
              </span>
              <span>
                <span className="block text-[14.5px] font-semibold tracking-[-0.01em]">{o.title}</span>
                {o.description ? (
                  <span id={`${field}-${o.value}-d`} className="mt-1 block text-[13px] leading-snug text-muted-foreground">
                    {o.description}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
