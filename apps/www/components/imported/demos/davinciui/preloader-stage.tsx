"use client";

/**
 * DavinciUI demo kit, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { RotateCcw } from "lucide-react";

/**
 * The frame a preloader preview plays in: the page it uncovers (the LAGUNE wordmark), the preloader on top,
 * and a button to play it again once it has gone. The preview's frame is the preloader's containing block, so
 * its fixed overlay stays inside the card; the demos turn the page scroll lock off.
 */
export function PreloaderStage({ children }: { children: (onComplete: () => void) => React.ReactNode }) {
  const [run, setRun] = React.useState(0);
  const [done, setDone] = React.useState(false);
  return (
    <div className="relative h-full w-full overflow-hidden bg-background" style={{ containerType: "inline-size" }}>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[clamp(2.5rem,12cqi,6rem)] leading-none font-semibold tracking-[-0.04em] text-foreground select-none">LAGUNE</span>
      </div>
      <React.Fragment key={run}>{children(() => setDone(true))}</React.Fragment>
      {done ? (
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setRun((r) => r + 1);
          }}
          className="absolute right-4 bottom-4 z-[10000] inline-flex items-center gap-1.5 rounded-[8px] bg-surface-2 px-3 py-1.5 text-xs font-medium text-foreground ring-1 ring-border hover:bg-surface-3"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Rejouer
        </button>
      ) : null}
    </div>
  );
}

/** The site's light or dark mode, for canvas pieces that need to be told (they cannot read CSS variables). */
export function useSiteMode(): "light" | "dark" {
  const [mode, setMode] = React.useState<"light" | "dark">("dark");
  React.useEffect(() => {
    const root = document.documentElement;
    const read = () => setMode(root.getAttribute("data-theme") === "light" ? "light" : "dark");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  return mode;
}
