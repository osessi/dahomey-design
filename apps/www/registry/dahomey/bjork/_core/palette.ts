/**
 * BJORK UI, _core/palette.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export type BjorkTone = "dark" | "light";

// Canvas, WebGL and SVG attribute colours. DOM code uses the --bjork-* tokens, which Dahomey defines
// from its own; these read the same tokens at run time, so a canvas follows the mode and the theme.
// The literal values are the server and first-paint fallbacks (Dahomey's dark and light defaults).
const FALLBACK = {
  dark: { background: "#0d0e0b", foreground: "#f5f6f0", "surface-1": "#151610", "surface-2": "#1d1f18", "surface-3": "#25271f", primary: "#c4521a", "primary-foreground": "#ffffff", "brand-3": "#3d9a8b", destructive: "#e5484d" },
  light: { background: "#f8f8f5", foreground: "#171714", "surface-1": "#ffffff", "surface-2": "#efeee8", "surface-3": "#e6e4dc", primary: "#c4521a", "primary-foreground": "#ffffff", "brand-3": "#3d9a8b", destructive: "#d93036" },
} as const;
type Token = keyof (typeof FALLBACK)["dark"];

function token(tone: BjorkTone, name: Token): string {
  if (typeof document === "undefined") return FALLBACK[tone][name];
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  return /^#[0-9a-f]{3,8}$/i.test(value) || /^rgba?\(/.test(value) ? value : FALLBACK[tone][name];
}

function rgb(color: string): [number, number, number] {
  if (color.startsWith("#")) {
    const h = color.length === 4 ? color.slice(1).split("").map((c) => c + c).join("") : color.slice(1, 7);
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b];
}

function alpha(tone: BjorkTone, name: Token, a: number): string {
  const [r, g, b] = rgb(token(tone, name));
  return `rgba(${r},${g},${b},${a})`;
}

function blend(tone: BjorkTone, name: Token, into: Token, t: number): string {
  const [r1, g1, b1] = rgb(token(tone, name));
  const [r2, g2, b2] = rgb(token(tone, into));
  const m = (x: number, y: number) => Math.round(x * t + y * (1 - t));
  return `rgb(${m(r1, r2)},${m(g1, g2)},${m(b1, b2)})`;
}

function live(tone: BjorkTone) {
  return {
    get bg() { return token(tone, "background"); },
    get stage() { return token(tone, "surface-1"); },
    get surface() { return token(tone, "surface-1"); },
    get raised() { return token(tone, "surface-2"); },
    get active() { return token(tone, "surface-3"); },
    get border() { return alpha(tone, "foreground", 0.1); },
    get borderStrong() { return alpha(tone, "foreground", 0.16); },
    get text() { return token(tone, "foreground"); },
    get textMedium() { return alpha(tone, "foreground", 0.78); },
    get textMuted() { return alpha(tone, "foreground", 0.64); },
    get textSoft() { return alpha(tone, "foreground", 0.54); },
    get textFaint() { return alpha(tone, "foreground", 0.22); },
    get hair() { return alpha(tone, "foreground", 0.1); },
    get accent() { return token(tone, "primary"); },
    get accentInk() { return blend(tone, "primary", "foreground", 0.7); },
    get accentFill() { return token(tone, "primary"); },
    get accentSoft() { return alpha(tone, "primary", 0.12); },
    get accentMuted() { return alpha(tone, "primary", 0.24); },
    get accentFg() { return token(tone, "primary-foreground"); },
    get success() { return token(tone, "brand-3"); },
    get warning() { return token(tone, "primary"); },
    get error() { return token(tone, "destructive"); },
  };
}

export const BJORK_PALETTE = { dark: live("dark"), light: live("light") };
