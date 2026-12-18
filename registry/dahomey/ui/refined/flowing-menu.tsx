"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { closestEdge } from "@/components/dahomey/refined/refined-core";
import { ArrowUpRight, FOCUS, Mark } from "@/components/dahomey/refined/refined-ui";

export type FlowingMenuItem = { label: string; href: string; /** A short line under the band: count, date, place. */ meta?: string; /** Words that run in the band under the pointer; the label by default. */ ticker?: string[] };

/**
 * A menu of full-width bands. When the pointer enters a band, a filled band slides in from the
 * edge it came through (top or bottom) and runs a ticker of the item's words; it leaves through
 * the edge the pointer leaves by. Keyboard focus brings it in from the top. Under
 * prefers-reduced-motion the band fades in and the ticker stands still.
 */
export function FlowingMenu({ items, label = "Menu", speed = 32, className }: { items: FlowingMenuItem[]; label?: string; /** Ticker speed, in px per second. */ speed?: number; className?: string }) {
  return (
    <nav aria-label={label} className={cn("@container w-full", className)}>
      <ul className="border-t border-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
        {items.map((item, i) => (
          <Band key={item.href} item={item} index={i} speed={speed} />
        ))}
      </ul>
      <style>{"@keyframes dh-flow{from{transform:translateX(0)}to{transform:translateX(-50%)}}"}</style>
    </nav>
  );
}

function Band({ item, index, speed }: { item: FlowingMenuItem; index: number; speed: number }) {
  // "in" = shown; "top"/"bottom" = parked outside that edge, ready to slide from (or to) it.
  const [state, setState] = React.useState<"in" | "top" | "bottom">("top");
  const [instant, setInstant] = React.useState(false);
  const words = item.ticker?.length ? item.ticker : [item.label];

  const enter = (edge: "top" | "bottom") => {
    // Park on the entry edge without a transition, then slide in on the next frame.
    setInstant(true);
    setState(edge);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setInstant(false);
        setState("in");
      }),
    );
  };
  const leave = (edge: "top" | "bottom") => setState(edge);

  const edgeOf = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return closestEdge(e.clientY - box.top, box.height);
  };

  const shown = state === "in";

  return (
    <li className="relative border-b border-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
      <a
        href={item.href}
        onPointerEnter={(e) => enter(edgeOf(e))}
        onPointerLeave={(e) => leave(edgeOf(e))}
        onFocus={() => enter("top")}
        onBlur={() => leave("bottom")}
        className={cn("group/band relative flex h-[88px] items-center overflow-hidden px-1 text-foreground no-underline @2xl:h-[112px]", FOCUS, "focus-visible:ring-offset-0 focus-visible:ring-inset")}
      >
        <span aria-hidden="true" className="w-12 shrink-0 font-mono text-[11px] text-[var(--faint,var(--muted-foreground))] tabular-nums @2xl:w-20">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[28px] leading-none font-semibold tracking-[-0.035em] @2xl:text-[44px]">{item.label}</span>
          {item.meta ? <span className="mt-2 block font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">{item.meta}</span> : null}
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-muted-foreground" />

        {/* The band that flows in: a copy of the row in the theme colour, with its ticker. */}
        <span
          aria-hidden="true"
          data-state={state}
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center overflow-hidden bg-primary text-primary-foreground",
            "transition-[translate,opacity] duration-[520ms] ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:translate-y-0 motion-reduce:duration-200",
            instant && "duration-0 motion-reduce:duration-0",
            state === "top" && "-translate-y-[101%] motion-reduce:opacity-0",
            state === "bottom" && "translate-y-[101%] motion-reduce:opacity-0",
            shown && "translate-y-0 opacity-100",
          )}
        >
          <span
            className="flex w-max shrink-0 items-center motion-safe:animate-[dh-flow_var(--flow-duration)_linear_infinite] [animation-play-state:paused] group-hover/band:[animation-play-state:running] group-focus-visible/band:[animation-play-state:running]"
            style={{ "--flow-duration": `${Math.max(6, (words.join("").length * 28 + words.length * 80) / speed) * 2}s` } as React.CSSProperties}
          >
            {[0, 1].map((copy) => (
              <span key={copy} className="flex shrink-0 items-center">
                {[...words, ...words, ...words].map((w, i) => (
                  <span key={`${copy}-${i}`} className="flex items-center">
                    <span className="px-6 text-[28px] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap @2xl:px-9 @2xl:text-[44px]">{w}</span>
                    <Mark size={9} className="bg-primary-foreground" />
                  </span>
                ))}
              </span>
            ))}
          </span>
        </span>
      </a>
    </li>
  );
}
