/*
 * Shared pieces of the Dahomey editor family: the controllable-state hook, reduced motion, the
 * class names of buttons, fields and popups, the prose styles of the editing surface, a segmented
 * control and a live region.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------- state */

/** A value that is controlled when `value` is given and kept inside otherwise. `onChange` fires either way. */
export function useControllableState<T>(value: T | undefined, defaultValue: T | (() => T), onChange?: (value: T) => void) {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const latest = React.useRef(current);
  React.useLayoutEffect(() => {
    latest.current = current;
  });
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(latest.current) : next;
      if (Object.is(resolved, latest.current)) return;
      latest.current = resolved;
      if (!controlled) setInner(resolved);
      onChange?.(resolved);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

/** Whether the visitor asked for less motion; false on the server. */
export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      m?.addEventListener?.("change", cb);
      return () => m?.removeEventListener?.("change", cb);
    },
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    () => false,
  );
}

/** The size of an element, followed as it changes (0 × 0 before the first layout). */
export function useSize<E extends HTMLElement>(): [React.RefObject<E | null>, { width: number; height: number }] {
  const ref = React.useRef<E>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize((s) => (s.width === el.clientWidth && s.height === el.clientHeight ? s : { width: el.clientWidth, height: el.clientHeight }));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

/* -------------------------------------------------------------- classes */

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

const BUTTON_BASE =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0";

export const PRIMARY = cn(BUTTON_BASE, FOCUS, "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]");
export const SECONDARY = cn(BUTTON_BASE, FOCUS, "bg-surface-2 text-foreground hover:bg-surface-3");
export const GHOST = cn(BUTTON_BASE, FOCUS, "px-2 text-muted-foreground hover:bg-surface-2 hover:text-foreground");
export const ICON_BUTTON = cn(
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-4",
  FOCUS,
);
/** A toggle in a toolbar: pressed reads as a tinted, brighter button. */
export const TOOL =
  "inline-flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[6px] px-1.5 text-[12px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface-3 hover:text-foreground aria-pressed:bg-[color-mix(in_oklab,var(--primary)_18%,transparent)] aria-pressed:text-foreground disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-[15px] " +
  FOCUS;

export const FIELD =
  "h-9 w-full min-w-0 rounded-md bg-input/60 px-3 text-[13px] text-foreground outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export const AREA = cn(FIELD, "h-auto min-h-[72px] resize-y py-2 leading-relaxed");

export const LABEL = "text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase";

/** A floating surface: popover tone with a hairline ring and a neutral drop. */
export const POPUP = "rounded-xl bg-popover text-popover-foreground shadow-[0_16px_40px_-16px_rgb(0_0_0/0.5)] ring-1 ring-border outline-none";
/** A popup that scales in, for Base UI popups (data-starting-style / data-ending-style). */
export const POPUP_ANIMATED = cn(
  POPUP,
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
);
export const MENU_ITEM =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] text-foreground outline-none select-none data-highlighted:bg-surface-2 aria-selected:bg-surface-2";

/**
 * The editing surface's typography: headings, lists, quotes, code, tables, links, the placeholder,
 * mentions and the selected cells, all drawn with the theme tokens.
 */
export const PROSE = cn(
  "text-[15px] leading-[1.7] text-foreground",
  "[&_.ProseMirror]:min-h-[inherit] [&_.ProseMirror]:outline-none [&_.ProseMirror]:break-words [&_.ProseMirror_>*+*]:mt-3",
  "[&_h1]:text-[28px] [&_h1]:leading-tight [&_h1]:font-semibold [&_h1]:tracking-[-0.025em] [&_.ProseMirror_>h1]:mt-7 [&_.ProseMirror_>h1:first-child]:mt-0",
  "[&_h2]:text-[21px] [&_h2]:leading-snug [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_.ProseMirror_>h2]:mt-6",
  "[&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:tracking-[-0.01em] [&_.ProseMirror_>h3]:mt-5",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:pl-1 [&_li_p]:my-0.5 [&_li::marker]:text-muted-foreground",
  "[&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground",
  "[&_a]:text-foreground [&_a]:underline [&_a]:decoration-[color-mix(in_oklab,var(--primary)_70%,transparent)] [&_a]:decoration-[1.5px] [&_a]:underline-offset-[3px]",
  "[&_:not(pre)>code]:rounded-[5px] [&_:not(pre)>code]:bg-surface-2 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.86em]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-surface-2 [&_pre]:px-4 [&_pre]:py-3 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-relaxed",
  "[&_hr]:my-6 [&_hr]:h-px [&_hr]:border-0 [&_hr]:bg-border [&_hr.ProseMirror-selectednode]:bg-primary",
  "[&_strong]:font-semibold",
  // Tables: tinted header, hairline grid drawn by the cell background gap, resize handle in --primary.
  "[&_.tableWrapper]:my-4 [&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-lg [&_table]:text-[14px]",
  "[&_td]:relative [&_td]:min-w-[80px] [&_td]:border [&_td]:border-border/70 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:relative [&_th]:border [&_th]:border-border/70 [&_th]:bg-surface-2 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td_p]:m-0 [&_th_p]:m-0",
  "[&_.selectedCell]:after:pointer-events-none [&_.selectedCell]:after:absolute [&_.selectedCell]:after:inset-0 [&_.selectedCell]:after:bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] [&_.selectedCell]:after:content-['']",
  "[&_.column-resize-handle]:pointer-events-none [&_.column-resize-handle]:absolute [&_.column-resize-handle]:top-0 [&_.column-resize-handle]:-right-px [&_.column-resize-handle]:bottom-0 [&_.column-resize-handle]:w-0.5 [&_.column-resize-handle]:bg-primary [&_.resize-cursor]:cursor-col-resize",
  // Placeholder of an empty block, written by the Placeholder extension.
  "[&_.is-empty]:before:pointer-events-none [&_.is-empty]:before:float-left [&_.is-empty]:before:h-0 [&_.is-empty]:before:text-muted-foreground/70 [&_.is-empty]:before:content-[attr(data-placeholder)]",
  "[&_.ProseMirror-gapcursor]:after:border-foreground",
  // Mentions, drawn as quiet tinted chips.
  "[&_.dh-mention]:rounded-[5px] [&_.dh-mention]:bg-surface-2 [&_.dh-mention]:px-1 [&_.dh-mention]:py-px [&_.dh-mention]:font-medium [&_.dh-mention]:text-[color-mix(in_oklab,var(--brand-2),var(--foreground)_45%)]",
  "[&_.dh-suggest-query]:rounded-[4px] [&_.dh-suggest-query]:bg-surface-2 [&_.dh-suggest-query]:px-0.5",
);

/* ------------------------------------------------------------- controls */

/** A one-of-many choice as a row of buttons: arrows move, the choice follows focus. */
export function Segmented<V extends string>({
  value,
  options,
  onValueChange,
  label,
  className,
}: {
  value: V;
  options: { value: V; label: React.ReactNode }[];
  onValueChange: (v: V) => void;
  label: string;
  className?: string;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-surface-2 p-0.5", className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + options.length) % options.length;
              onValueChange(options[next].value);
              refs.current[next]?.focus();
            }}
            className={cn(
              FOCUS,
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 text-[12px] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none [&_svg]:size-3.5",
              on && "bg-surface-1 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)]",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** A visually hidden polite live region; set `message` to announce it. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {message}
    </span>
  );
}

/** A keyboard key, drawn as a small tinted cap. */
export function Key({ children }: { children: React.ReactNode }) {
  return <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-surface-3 px-1 font-mono text-[10.5px] font-medium text-muted-foreground">{children}</kbd>;
}
