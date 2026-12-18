/*
 * Ported from github.com/osessi/ifa apps/desktop/src/orb/OrbFallback.tsx
 * Copyright 2026 Sêssi (github.com/osessi)
 * Licensed under the Apache License, Version 2.0: http://www.apache.org/licenses/LICENSE-2.0
 */
"use client";

import { useId } from "react";

import {
  BEAD,
  DEFAULT_INKS,
  LOOKS,
  PUPIL,
  toCss,
  type EyeStyle,
  type OrbState,
  type Rgb,
} from "./look";
import { VIEW } from "./shaders";

export interface OrbFallbackProps {
  state: OrbState;
  eyes?: EyeStyle;
  /** The sphere's two inks (linear RGB), the theme's by default. */
  inks?: readonly [Rgb, Rgb];
}

/**
 * Static orb, drawn as vector shapes (crisp at any size): shown without WebGL2, after a lost
 * context, or when the visitor asked for reduced motion. Same colours, same eyes, no motion.
 */
export function OrbFallback({ state, eyes = "soft", inks = DEFAULT_INKS }: OrbFallbackProps) {
  const id = useId().replace(/:/g, "");
  const look = LOOKS[state];
  const [a1] = inks;
  // The rim keeps the theme's own ink: the second ink only lights the sphere's depths (shader).
  const rim = look.toneAmt > 0 ? look.tone : a1;
  const dim = 1 - look.dim;
  const open = Math.max(0.08, look.open);
  const [rx, ry] =
    eyes === "pills" ? [0.065, 0.118] : eyes === "soft" ? [0.143, 0.105] : [0.161, 0.1];
  const corner = eyes === "almond" ? rx : Math.min(eyes === "pills" ? rx : 0.084, ry * open);
  // The agumaga ring as in the shader: radius 1.07, tilted 0.42 rad toward the viewer.
  const beads =
    look.beads > 0
      ? Array.from({ length: 8 }, (_, i) => {
          const t = (i * Math.PI) / 4;
          const z = Math.sin(t) * 1.07;
          return { i, x: Math.cos(t) * 1.07, y: z * Math.sin(0.42), front: z * Math.cos(0.42) >= 0 };
        })
      : [];
  const bead = (b: (typeof beads)[number]) => (
    <g key={b.i} data-orb-bead={b.front ? "front" : "back"} opacity={b.front ? 1 : 0.55}>
      <circle cx={b.x} cy={b.y} r="0.052" fill={toCss(BEAD)} />
      <circle cx={b.x - 0.016} cy={b.y - 0.018} r="0.014" fill={toCss([1, 1, 1], 0.9)} />
    </g>
  );
  return (
    <svg
      data-testid="orb-fallback"
      data-orb-fallback-state={state}
      viewBox={`${-VIEW} ${-VIEW} ${2 * VIEW} ${2 * VIEW}`}
      width="100%"
      height="100%"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id={`${id}g`} cx="0.42" cy="0.38" r="0.62">
          <stop offset="0" stopColor={toCss(a1, dim)} />
          <stop offset="0.7" stopColor={toCss([0.01, 0.01, 0.02], 1)} />
          <stop offset="1" stopColor={toCss(rim, dim)} />
        </radialGradient>
      </defs>
      {beads.filter((b) => !b.front).map(bead)}
      <circle r="1" fill={`url(#${id}g)`} />
      {beads.filter((b) => b.front).map(bead)}
      {look.sparks > 0 ? (
        <circle
          r="1.12"
          fill="none"
          stroke={toCss(look.tone)}
          strokeWidth="0.035"
          strokeDasharray="0.62 1.73"
          strokeLinecap="round"
        />
      ) : null}
      {[-0.26, 0.26].map((x) => (
        <g key={x} transform={`translate(${x} -0.05)`}>
          <rect
            x={-rx}
            y={-ry * open}
            width={2 * rx}
            height={2 * ry * open}
            rx={corner}
            ry={eyes === "almond" ? ry * open : corner}
            fill={toCss([1, 1, 1], dim)}
          />
          {open > 0.5 ? (
            <>
              {look.iris > 0 ? <circle r="0.078" fill={toCss(look.tone)} /> : null}
              <circle r="0.041" fill={toCss(PUPIL)} />
            </>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
