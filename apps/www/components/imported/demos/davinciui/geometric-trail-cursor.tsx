"use client";

/**
 * Traînée de polygones au curseur demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { GeometricTrailCursor } from "@/registry/dahomey/davinciui/geometric-trail-cursor";

/** The canvas needs real colours: Dahomey's tokens, read from the page and again when the mode or theme changes. */
function useTokens(ref: React.RefObject<HTMLElement | null>) {
  const [tokens, setTokens] = useState<{ active: string; ghost: string; background: string } | null>(null);
  useEffect(() => {
    const read = () => {
      const css = getComputedStyle(ref.current ?? document.body);
      const v = (name: string) => css.getPropertyValue(name).trim();
      setTokens({ active: v("--primary"), ghost: v("--surface-3"), background: v("--background") });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-preset", "style"] });
    return () => observer.disconnect();
  }, [ref]);
  return tokens;
}

// DavinciUI's preview, coloured with Dahomey's tokens.
export default function Preview() {
  const previewRef = useRef<HTMLDivElement>(null);
  const tokens = useTokens(previewRef);
  return (
    <div ref={previewRef} className="absolute inset-0 cursor-none overflow-hidden bg-background">
      {tokens && (
        <GeometricTrailCursor
          key={`${tokens.active}${tokens.background}`}
          containerRef={previewRef}
          activeColor={tokens.active}
          ghostColor={tokens.ghost}
          backgroundColor={tokens.background}
          colorCycle={false}
          glow={0}
          zIndex={1}
        />
      )}
      <p className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-8 text-center text-[clamp(2.5rem,7vw,5.5rem)] font-black tracking-[-0.07em] text-foreground">
        LAGUNE
      </p>
    </div>
  );
}
