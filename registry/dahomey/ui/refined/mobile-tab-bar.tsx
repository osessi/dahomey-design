"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type TabBarItem = { id: string; label: string; icon: React.ReactNode; href?: string; /** A count on the icon. */ badge?: number };
export type TabBarAction = { label: string; icon: React.ReactNode; onSelect?: () => void };

/** A short buzz on phones that have one, if the user allows motion. */
export function tap(enabled: boolean) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate(8);
}

/**
 * The bottom bar of a phone app: one continuous bar, the tabs split around a raised squircle
 * that opens a sheet of quick actions. A marker slides under the current tab; the current tab is
 * marked for assistive tech; counts sit on the icons. A short buzz on tap where the phone has
 * one (never under prefers-reduced-motion). The sheet is a menu: arrows move, Escape closes.
 */
export function MobileTabBar({
  items,
  value,
  defaultValue,
  onValueChange,
  actions = [],
  actionLabel = "Créer",
  label = "Navigation principale",
  haptics = true,
  className,
}: {
  /** Four tabs read best: two on each side of the action. */
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** The quick actions behind the centre button; none hides it. */
  actions?: TabBarAction[];
  actionLabel?: string;
  label?: string;
  haptics?: boolean;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id);
  const current = value ?? inner;
  const [open, setOpen] = React.useState(false);
  const sheet = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const ids = React.useId();
  const half = Math.ceil(items.length / 2);
  const left = items.slice(0, half);
  const right = items.slice(half);
  const withAction = actions.length > 0;
  const slots = items.length + (withAction ? 1 : 0);
  const index = items.findIndex((i) => i.id === current);
  const slot = index < half || !withAction ? index : index + 1;

  React.useEffect(() => {
    if (!open) return;
    sheet.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [open]);

  const choose = (id: string) => {
    tap(haptics);
    if (value === undefined) setInner(id);
    onValueChange?.(id);
  };

  const tab = (it: TabBarItem) => {
    const on = it.id === current;
    const inner = (
      <>
        <span className={cn("relative grid size-6 place-items-center transition-transform duration-300 ease-[cubic-bezier(0.3,1.5,0.5,1)] motion-reduce:transition-none [&_svg]:size-[22px]", on && "-translate-y-0.5")}>
          {it.icon}
          {it.badge ? (
            <span aria-hidden="true" className="absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 font-mono text-[9.5px] font-semibold text-primary-foreground tabular-nums">
              {it.badge > 99 ? "99+" : it.badge}
            </span>
          ) : null}
        </span>
        <span className={cn("text-[10.5px] leading-none", on ? "font-semibold text-foreground" : "text-muted-foreground")}>{it.label}</span>
        {it.badge ? <span className="sr-only">, {it.badge}</span> : null}
      </>
    );
    const cls = cn("relative z-[1] flex h-full flex-1 flex-col items-center justify-center gap-1 rounded-xl", on ? "text-foreground" : "text-muted-foreground hover:text-foreground", FOCUS);
    return it.href ? (
      <a key={it.id} href={it.href} aria-current={on ? "page" : undefined} onClick={() => choose(it.id)} className={cls}>
        {inner}
      </a>
    ) : (
      <button key={it.id} type="button" aria-current={on ? "page" : undefined} onClick={() => choose(it.id)} className={cls}>
        {inner}
      </button>
    );
  };

  return (
    <nav aria-label={label} className={cn("relative w-full", className)}>
      {withAction ? (
        <div
          ref={sheet}
          id={`${ids}-sheet`}
          role="menu"
          aria-label={actionLabel}
          inert={!open}
          onKeyDown={(e) => {
            const btns = [...(sheet.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
            const i = btns.indexOf(document.activeElement as HTMLButtonElement);
            if (e.key === "Escape") {
              setOpen(false);
              trigger.current?.focus();
            } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              btns[(i + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length]?.focus();
            }
          }}
          className={cn(
            "absolute inset-x-2 bottom-[calc(100%+10px)] z-10 grid gap-px overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)] transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
          )}
        >
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              onClick={() => {
                tap(haptics);
                a.onSelect?.();
                setOpen(false);
                trigger.current?.focus();
              }}
              className="flex h-12 items-center gap-3 bg-[var(--surface-1,var(--card))] px-4 text-left text-[14px] font-medium outline-none hover:bg-[var(--surface-2,var(--muted))] focus-visible:bg-[var(--surface-2,var(--muted))] [&_svg]:size-[18px] [&_svg]:text-muted-foreground"
            >
              {a.icon}
              {a.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative flex h-[68px] items-stretch rounded-[22px] bg-[var(--surface-1,var(--card))] px-1.5 shadow-[0_12px_32px_-18px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
        {index >= 0 ? (
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 h-[3px] w-5 rounded-full bg-primary transition-[left] duration-[420ms] ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none"
            style={{ left: `calc(6px + (100% - 12px) * ${(slot + 0.5) / slots} - 10px)` }}
          />
        ) : null}
        {left.map(tab)}
        {withAction ? (
          <div className="relative flex flex-1 items-start justify-center">
            <button
              ref={trigger}
              type="button"
              aria-label={actionLabel}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={`${ids}-sheet`}
              onClick={() => {
                tap(haptics);
                setOpen((o) => !o);
              }}
              className="-mt-4 grid size-[58px] place-items-center rounded-[20px] bg-primary text-primary-foreground shadow-[0_10px_22px_-12px_rgb(0_0_0/0.7)] outline-none [corner-shape:squircle] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 motion-reduce:active:scale-100"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 transition-transform duration-300 ease-[cubic-bezier(0.3,1.5,0.5,1)] motion-reduce:transition-none", open && "rotate-45")}>
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ) : null}
        {right.map(tab)}
      </div>
    </nav>
  );
}
