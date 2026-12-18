'use client';

/**
 * Accept invitation, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

/** Figma's W, in its own box (24.97 × 13.87). */
const W =
  'M21.377 0C21.377 0 18.14 9.233 18.017 9.574C17.95 9.402 14.331 0 14.331 0H11.069C11.069 0 7.462 9.574 7.41 9.703C7.353 9.57 3.508 0 3.508 0H0L5.853 13.871H9.059L12.716 4.054H12.773C12.81 4.149 16.51 13.871 16.51 13.871H19.827C19.827 13.871 24.932 0.114 24.967 0H21.377Z';

/** Figma's tile, 46.24 × 46.89 with a 16.18 radius, at its place in the 47.25 × 48 icon. */
const TILE = { x: 0.69, y: 0.81, width: 46.24, height: 46.89, rx: 16.18 };


/**
 * The app icon at the top of a sign-in card: Figma's glass tile, a W lit from below. It is not the
 * flat brand mark of an app's sidebar, and it keeps its colours in dark mode, so it draws with the
 * light palette's primitives. Figma lights the tile with blurred, blended shapes; here that light is
 * two gradients in the nearest tokens. Decorative: the title beside it names the product.
 */
export function AppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 47.25 48"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('size-ws-18 shrink-0', className)}
    >
      <rect {...TILE} className="fill-(--primary)" />
      <path transform="translate(11.32 18.61)" d={W} className="fill-(--primary-foreground)" />
    </svg>
  );
}
