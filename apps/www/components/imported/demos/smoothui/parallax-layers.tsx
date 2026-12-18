"use client";

/**
 * Parallax Layers demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ParallaxLayers, {
  type ParallaxLayer,
} from "@/registry/dahomey/smoothui/parallax-layers";
import { useRef } from "react";

const LAYERS: ParallaxLayer[] = [
  {
    content: (
      <svg
        aria-hidden="true"
        className="size-full overflow-visible"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 480 300"
      >
        <circle className="fill-primary/60" cx="338" cy="94" r="48" />
      </svg>
    ),
    depth: 0.12,
    id: "sun",
  },
  {
    content: (
      <svg
        aria-hidden="true"
        className="size-full overflow-visible"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 480 300"
      >
        <path
          className="fill-muted-foreground"
          d="M-130 246 86 115l66 31 48-50 78 61 48-31 75 54 190 36v180h-721Z"
        />
        <path
          className="fill-muted-foreground"
          d="m159 140 41-44 52 41-33-8-22-14-13 19z"
        />
      </svg>
    ),
    depth: 0.47,
    id: "mountains",
  },
  {
    content: (
      <svg
        aria-hidden="true"
        className="size-full overflow-visible"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 480 300"
      >
        <path
          className="fill-foreground"
          d="M-130 207C-34 229 10 189 59 198c61 11 93 48 157 42 72-6 137-51 195-43 46 6 103 43 190 18v190h-731Z"
        />
        <path
          className="fill-foreground"
          d="M-130 269C-20 283 35 240 98 242c79 3 109 38 190 37 68 0 91-37 172-36 47 1 91 24 141 23v139h-731Z"
        />
      </svg>
    ),
    depth: 1,
    id: "foothills",
  },
];

export default function ParallaxLayersDemo() {
  const scroll = useRef<HTMLDivElement>(null);

  return (
    <div
      aria-label="Layered landscape"
      className="focus-visible:ring-[3px] focus-visible:ring-ring/80 relative aspect-[16/10] w-full max-w-lg overflow-y-auto overscroll-contain rounded-xl outline-none"
      ref={scroll}
      role="region"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the scrollable region needs a keyboard entry point.
      tabIndex={0}
    >
      <ParallaxLayers
        className="sticky top-0 h-full overflow-hidden bg-surface-2"
        container={scroll}
        direction="both"
        layers={LAYERS}
        pointerParallax
        range={32}
      />
      <div aria-hidden="true" className="h-20" />
    </div>
  );
}
