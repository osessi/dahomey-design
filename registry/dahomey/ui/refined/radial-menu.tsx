"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { wrapIndex } from "@/components/dahomey/refined/refined-core";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type RadialAction = { label: string; icon: React.ReactNode; onSelect?: () => void; href?: string };

/**
 * Where each action sits around the trigger, in px from its centre: spread evenly from `start`
 * to `end` degrees (0 is to the right, -90 straight up), at `radius`, or on a spiral that moves
 * out by `spiral` px per action.
 */
export function radialPositions(count: number, { radius = 92, start = -180, end = 0, spiral = 0 } = {}) {
  const span = end - start;
  const full = Math.abs(span) >= 360;
  const stepCount = full ? count : Math.max(1, count - 1);
  return Array.from({ length: count }, (_, i) => {
    const a = ((start + (count === 1 ? span / 2 : (span * i) / stepCount)) * Math.PI) / 180;
    const r = radius + spiral * i;
    return { x: Math.round(r * Math.cos(a) * 100) / 100, y: Math.round(r * Math.sin(a) * 100) / 100 };
  });
}

/**
 * A round trigger that fans its actions out around it, on an arc or a spiral. Menu pattern: the
 * trigger says it opens a menu, the actions are menu items; arrows go round, Home and End jump,
 * Escape and Tab close (focus back on the trigger), a click outside closes. Each action shows
 * its name on hover and focus. Under prefers-reduced-motion the actions appear in place.
 */
export function RadialMenu({
  actions,
  label = "Actions",
  radius = 92,
  start = -180,
  end = 0,
  spiral = 0,
  icon,
  className,
}: {
  actions: RadialAction[];
  /** The name of the trigger and of the menu. */
  label?: string;
  radius?: number;
  /** The arc, in degrees: 0 is to the right, -90 straight up. */
  start?: number;
  end?: number;
  /** Px added to the radius for each next action, for a spiral. */
  spiral?: number;
  /** The trigger's icon; a plus that turns into a cross by default. */
  icon?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [focus, setFocus] = React.useState(0);
  const items = React.useRef<(HTMLElement | null)[]>([]);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const menuId = React.useId();
  const spots = radialPositions(actions.length, { radius, start, end, spiral });

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  React.useEffect(() => {
    if (open) items.current[focus]?.focus();
  }, [open, focus]);

  const close = (toTrigger = true) => {
    setOpen(false);
    if (toTrigger) trigger.current?.focus();
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    const n = actions.length;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") close(false);
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setFocus((f) => wrapIndex(f + 1, n));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setFocus((f) => wrapIndex(f - 1, n));
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocus(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocus(n - 1);
    }
  };

  return (
    <div ref={root} className={cn("relative inline-grid size-14 place-items-center", className)}>
      <div id={menuId} role="menu" aria-label={label} inert={!open} onKeyDown={onMenuKey} className="absolute top-1/2 left-1/2 size-0">
        {actions.map((a, i) => {
          const p = spots[i];
          const shared = {
            role: "menuitem",
            tabIndex: open && i === focus ? 0 : -1,
            "aria-label": a.label,
            onFocus: () => setFocus(i),
            className: cn(
              "group/item absolute top-0 left-0 grid size-11 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_8px_20px_-12px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] outline-none hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-[18px]",
              !reduced && "transition-[translate,scale,opacity,background-color,color] duration-[380ms] ease-[cubic-bezier(0.34,1.4,0.5,1)]",
              open ? "opacity-100" : "pointer-events-none scale-50 opacity-0",
            ),
            style: {
              translate: open ? `calc(${p.x}px - 50%) calc(${p.y}px - 50%)` : "-50% -50%",
              transitionDelay: reduced ? undefined : `${(open ? i : actions.length - 1 - i) * 28}ms`,
            } as React.CSSProperties,
            ref: (el: HTMLElement | null) => {
              items.current[i] = el;
            },
          };
          const inner = (
            <>
              {a.icon}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-[11.5px] font-medium whitespace-nowrap text-background opacity-0 transition-opacity group-hover/item:opacity-100 group-focus-visible/item:opacity-100 motion-reduce:transition-none"
              >
                {a.label}
              </span>
            </>
          );
          return a.href ? (
            <a key={a.label} href={a.href} {...shared} onClick={() => close(false)}>
              {inner}
            </a>
          ) : (
            <button
              key={a.label}
              type="button"
              {...shared}
              onClick={() => {
                a.onSelect?.();
                close();
              }}
            >
              {inner}
            </button>
          );
        })}
      </div>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setFocus(0);
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            setFocus(e.key === "ArrowUp" ? actions.length - 1 : 0);
            setOpen(true);
          }
        }}
        className="relative z-10 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-5"
      >
        {icon ?? (
          <svg viewBox="0 0 20 20" aria-hidden="true" className={cn("transition-transform duration-300 motion-reduce:transition-none", open && "rotate-45")}>
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </button>
    </div>
  );
}
