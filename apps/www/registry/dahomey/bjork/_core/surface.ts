/**
 * BJORK UI, _core/surface.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { CSSProperties } from "react";
import type { BjorkTone } from "./palette";

// The library surface, defined from Dahomey's tokens (the same for both tones: Dahomey's tokens carry the mode).
export const BJORK_SURFACE = {
  light: {
    surface: "var(--card)", surfaceMuted: "var(--surface-2)", surfaceHover: "var(--surface-2)", surfaceActive: "var(--surface-3)",
    panel: "var(--surface-1)", menu: "var(--popover)", field: "var(--surface-2)",
    fieldMuted: "var(--surface-2)", fieldInset: "var(--surface-3)",
    border: "var(--border)", borderMuted: "color-mix(in srgb, var(--foreground) 5%, transparent)", borderStrong: "var(--input)",
    shadowSurface: "none",
    shadowSoft: "none",
    shadowPanel: "none",
    shadowMenu: "none",
    shadowInset: "none",
  },
  dark: {
    surface: "var(--card)", surfaceMuted: "var(--surface-2)", surfaceHover: "var(--surface-2)", surfaceActive: "var(--surface-3)",
    panel: "var(--surface-1)", menu: "var(--popover)", field: "var(--surface-2)",
    fieldMuted: "var(--surface-2)", fieldInset: "var(--surface-3)",
    border: "var(--border)", borderMuted: "color-mix(in srgb, var(--foreground) 5%, transparent)", borderStrong: "var(--input)",
    shadowSurface: "none",
    shadowSoft: "none",
    shadowPanel: "none",
    shadowMenu: "none",
    shadowInset: "none",
  },
} as const;

/** Writes the surface tokens for a pinned tone as --bjork-* custom properties. Spread first; kit-specific keys may override. */
export function surfaceVars(tone: BjorkTone): CSSProperties {
  const s = BJORK_SURFACE[tone];
  return {
    "--bjork-surface": s.surface, "--bjork-surface-muted": s.surfaceMuted, "--bjork-surface-hover": s.surfaceHover,
    "--bjork-surface-active": s.surfaceActive, "--bjork-panel": s.panel, "--bjork-menu": s.menu, "--bjork-field": s.field,
    "--bjork-field-muted": s.fieldMuted, "--bjork-field-inset": s.fieldInset, "--bjork-border": s.border,
    "--bjork-border-muted": s.borderMuted, "--bjork-border-strong": s.borderStrong,
    "--bjork-shadow-surface": s.shadowSurface, "--bjork-shadow-soft": s.shadowSoft, "--bjork-shadow-panel": s.shadowPanel,
    "--bjork-shadow-menu": s.shadowMenu, "--bjork-shadow-inset": s.shadowInset,
  } as CSSProperties;
}
