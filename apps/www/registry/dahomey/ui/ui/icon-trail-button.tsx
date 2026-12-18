"use client";

/*
 * Adapted from Tween UI « Icon Trail Button » (github.com/StaticMania/tween-ui).
 * MIT License. Copyright (c) 2026 StaticMania. The full notice is in THIRD_PARTY.md
 * of github.com/osessi/dahomey-design.
 */

import { type ComponentPropsWithoutRef, type ReactNode, type SVGProps, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

function StackedChevron(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M8 5h2v2H8zM11 8h2v2h-2zM14 11h2v2h-2zM11 14h2v2h-2zM8 17h2v2H8z" />
    </svg>
  );
}

type State = "idle" | "expand" | "park";
const EXPAND_MS = 340;
const PARK_MS = 260;
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";
const TRAIL = [1, 0.8, 0.6, 0.4, 0.2] as const;
const DELAYS = [
  "group-data-[state=expand]:delay-[40ms]",
  "group-data-[state=expand]:delay-[65ms]",
  "group-data-[state=expand]:delay-[90ms]",
  "group-data-[state=expand]:delay-[115ms]",
  "group-data-[state=expand]:delay-[140ms]",
];

const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isOn = (el: HTMLElement) => !el.matches("[disabled]") && (el.matches(":focus-visible") || (canHover() && el.matches(":hover")));

/**
 * The knob's three states: on hover or focus it stretches over the whole pill while a trail
 * of chevrons runs through it (expand), then parks on the right (park); on leave it runs back.
 */
function useTrail() {
  const [state, setStateValue] = useState<State>("idle");
  const ref = useRef<HTMLElement | null>(null);
  const stateRef = useRef<State>("idle");
  const dir = useRef<"in" | "out" | null>(null);
  const timer = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const set = useCallback((next: State) => {
    stateRef.current = next;
    setStateValue(next);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wait = (ms: number) => {
      clear();
      timer.current = window.setTimeout(() => {
        timer.current = null;
        step();
      }, ms);
    };
    const step = () => {
      const on = isOn(el);
      if (reducedMotion()) {
        clear();
        set(on ? "park" : "idle");
        return;
      }
      if (on) {
        if (stateRef.current === "park") return;
        if (stateRef.current === "idle") {
          set("expand");
          dir.current = "in";
          wait(EXPAND_MS);
          return;
        }
        if (dir.current === "in" && timer.current !== null) return;
        clear();
        set("park");
        dir.current = "in";
        return;
      }
      if (stateRef.current === "idle") return;
      if (stateRef.current === "park") {
        set("expand");
        dir.current = "out";
        wait(PARK_MS);
        return;
      }
      if (dir.current === "out" && timer.current !== null) return;
      clear();
      set("idle");
      dir.current = "out";
    };
    const events = ["pointerenter", "pointerleave", "focus", "blur"] as const;
    for (const e of events) el.addEventListener(e, step);
    return () => {
      clear();
      for (const e of events) el.removeEventListener(e, step);
    };
  }, [clear, set]);

  return { state, ref };
}

type Own = { children: ReactNode; labelClassName?: string; className?: string };

/**
 * A pill button with a knob on the left: on hover or keyboard focus the knob sweeps across the
 * pill with a trail of chevrons and parks on the right, the label sliding the other way. On
 * touch screens it only presses. Under prefers-reduced-motion it jumps between rest and parked.
 */
export function IconTrailButton({
  children,
  labelClassName,
  className,
  ...props
}: Own & (({ href: string } & Omit<ComponentPropsWithoutRef<"a">, "children">) | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "children">))) {
  const { state, ref } = useTrail();
  const classes = cn(
    "group relative inline-flex h-12 cursor-pointer items-center overflow-hidden rounded-full bg-foreground p-1 text-background no-underline outline-none select-none transition-[scale] duration-[280ms] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background not-disabled:active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
    EASE,
    className,
  );
  const inner = (
    <>
      <span
        className={cn(
          "absolute inset-y-1 left-1 z-10 w-13 overflow-hidden rounded-full bg-primary text-primary-foreground transition-[width,left] duration-500 group-data-[state=expand]:w-[calc(100%-8px)] group-data-[state=expand]:duration-[640ms] group-data-[state=park]:left-[calc(100%-3.25rem-0.25rem)] motion-reduce:transition-none",
          EASE,
        )}
      >
        <span aria-hidden="true" className={cn("absolute inset-0 grid place-items-center transition-opacity duration-[260ms] group-data-[state=expand]:opacity-0 motion-reduce:transition-none", EASE)}>
          <StackedChevron className="size-6" />
        </span>
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-around px-3">
          {TRAIL.map((opacity, i) => (
            <span
              key={opacity}
              className={cn(
                "size-6 -translate-x-1.5 opacity-0 transition-[opacity,translate] duration-[260ms] group-data-[state=expand]:translate-x-0 group-data-[state=expand]:opacity-100 group-data-[state=park]:translate-x-1.5 group-data-[state=park]:opacity-0 motion-reduce:transition-none",
                EASE,
                DELAYS[i],
              )}
            >
              <StackedChevron className="size-full" style={{ opacity }} />
            </span>
          ))}
        </span>
      </span>
      <span
        className={cn(
          "relative z-20 mr-4 ml-[60px] text-[14px] font-medium whitespace-nowrap transition-[scale,opacity,margin] duration-500 group-data-[state=expand]:scale-90 group-data-[state=expand]:opacity-0 group-data-[state=expand]:duration-[640ms] group-data-[state=park]:mr-[60px] group-data-[state=park]:ml-4 motion-reduce:transition-none",
          EASE,
          labelClassName,
        )}
      >
        {children}
      </span>
    </>
  );
  if (props.href !== undefined) {
    return (
      <a {...(props as ComponentPropsWithoutRef<"a">)} ref={(el) => void (ref.current = el)} data-state={state} className={classes}>
        {inner}
      </a>
    );
  }
  const { type = "button", ...rest } = props as ComponentPropsWithoutRef<"button">;
  return (
    <button {...rest} ref={(el) => void (ref.current = el)} type={type} data-state={state} className={classes}>
      {inner}
    </button>
  );
}
