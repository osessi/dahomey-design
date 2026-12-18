"use client";

import * as React from "react";

const ticks = new Set<() => void>();
let current = 0;
let timer = 0;

function subscribe(onTick: () => void) {
  ticks.add(onTick);
  if (!timer) {
    current = Date.now();
    timer = window.setInterval(() => {
      current = Date.now();
      ticks.forEach((t) => t());
    }, 30_000);
  }
  return () => {
    ticks.delete(onTick);
    if (!ticks.size) {
      window.clearInterval(timer);
      timer = 0;
    }
  };
}

/**
 * The time now, refreshed every 30 s, or null on the server and while hydrating: times and
 * ages depend on the visitor's clock and zone, so they are rendered on the client only.
 */
export function useNow(): Date | null {
  const ms = React.useSyncExternalStore(
    subscribe,
    () => current || (current = Date.now()),
    () => 0,
  );
  return React.useMemo(() => (ms ? new Date(ms) : null), [ms]);
}

const never = () => () => undefined;

/** A browser capability, read on the client only (false on the server and while hydrating). */
export function useClientCheck(check: () => boolean): boolean {
  return React.useSyncExternalStore(never, check, () => false);
}
