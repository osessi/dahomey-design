"use client";

import { useEffect, useRef, useState } from "react";
import { ORB_STATES, Orb, type OrbState } from "@/registry/dahomey/ui/orb";

declare global {
  interface Window {
    /** The captured first frame, as a data URL (read by scripts/orb-stills.mjs). */
    __orbStill?: string;
  }
}

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * /dev/orb-still?state=speaking&p=%23c4521a&b=%236f60e6&size=228 draws the orb settled in
 * its state and stores its first frame (time 0, nothing moved yet) in window.__orbStill.
 */
export function OrbStillCapture() {
  const host = useRef<HTMLDivElement>(null);
  const [params, setParams] = useState<{ state: OrbState; p: string; b: string; size: number } | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const state = (ORB_STATES as readonly string[]).includes(q.get("state") ?? "") ? (q.get("state") as OrbState) : "sleeping";
    const p = HEX.test(q.get("p") ?? "") ? q.get("p")! : "#c4521a";
    const b = HEX.test(q.get("b") ?? "") ? q.get("b")! : "#6f60e6";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the URL
    setParams({ state, p, b, size: Number(q.get("size")) || 228 });
  }, []);

  if (!params) return null;
  return (
    <div ref={host} style={{ padding: 0, background: "transparent" }}>
      <Orb
        state={params.state}
        size={params.size}
        palette={[params.p, params.b]}
        followPointer={false}
        settled
        onFirstFrame={() => {
          const canvas = host.current?.querySelector("canvas");
          if (canvas) window.__orbStill = canvas.toDataURL("image/webp", 0.82);
        }}
      />
    </div>
  );
}
