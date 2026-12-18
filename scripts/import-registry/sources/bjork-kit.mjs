// What BJORK UI needs to run on Dahomey: its tokens defined from Dahomey's, the run-time palette
// its canvases read, a mode hook in place of next-themes, a haptics call in place of web-haptics,
// and the stand-in for its gallery chrome (the demo pages render their scene alone).

/** BJORK's --bjork-* tokens, as Dahomey expressions (the same in light and dark: Dahomey's tokens carry the mode). */
const mix = (token, pct, base = "transparent") => `color-mix(in srgb, var(--${token}) ${pct}%, ${base})`;
export const BJORK_TOKENS = {
  "bjork-bg": "var(--background)",
  "bjork-surface": "var(--card)",
  "bjork-surface-muted": "var(--surface-2)",
  "bjork-surface-hover": "var(--surface-2)",
  "bjork-surface-active": "var(--surface-3)",
  "bjork-panel": "var(--surface-1)",
  "bjork-menu": "var(--popover)",
  "bjork-field": "var(--surface-2)",
  "bjork-field-muted": "var(--surface-2)",
  "bjork-field-inset": "var(--surface-3)",
  "bjork-error-bg": mix("destructive", 10, "var(--card)"),
  "bjork-text": "var(--foreground)",
  "bjork-text-strong": mix("foreground", 92),
  "bjork-text-medium": mix("foreground", 80),
  "bjork-text-muted": "var(--muted-foreground)",
  "bjork-text-soft": mix("foreground", 62),
  "bjork-text-faint": mix("foreground", 26),
  "bjork-inverted-text": "var(--background)",
  "bjork-border": "var(--border)",
  "bjork-border-muted": mix("foreground", 5),
  "bjork-border-strong": "var(--input)",
  "bjork-hair": "var(--border)",
  "bjork-thumb": mix("foreground", 45),
  "bjork-track": "var(--surface-3)",
  "bjork-accent": "var(--primary)",
  "bjork-accent-hover": mix("primary", 86, "var(--foreground)"),
  "bjork-accent-soft": mix("primary", 12),
  "bjork-accent-muted": mix("primary", 24),
  "bjork-accent-badge": mix("primary", 16),
  "bjork-accent-badge-foreground": mix("primary", 70, "var(--foreground)"),
  "bjork-accent-foreground": "var(--primary-foreground)",
  "bjork-accent-ink": mix("primary", 70, "var(--foreground)"),
  "bjork-accent-fill": "var(--primary)",
  "bjork-accent-fill-hover": mix("primary", 86, "var(--foreground)"),
  "bjork-ring-offset": "var(--background)",
  "bjork-card": "var(--card)",
  "bjork-card-hover": "var(--surface-2)",
  "bjork-card-inset": "var(--surface-2)",
  "bjork-card-raised": "var(--surface-2)",
  "bjork-raised": "var(--surface-2)",
  "bjork-chart-bg": "var(--card)",
  "bjork-success": "var(--brand-3)",
  "bjork-success-soft": mix("brand-3", 14),
  "bjork-warning": "var(--primary)",
  "bjork-warning-soft": mix("primary", 14),
  "bjork-error": "var(--destructive)",
  "bjork-error-soft": mix("destructive", 12),
};
/** Shadow tokens: Dahomey draws none. */
export const BJORK_SHADOWS = ["bjork-shadow-surface", "bjork-shadow-soft", "bjork-shadow-panel", "bjork-shadow-menu", "bjork-shadow-inset", "bjork-raised-shadow"];

/**
 * The stylesheet every BJORK item ships (its registry `css`): the tokens on :root, then BJORK's range
 * thumb and layered buttons, flat (no gloss overlay, no coloured glow, no drop shadow).
 */
export const bjorkCss = {
  ":root, .dark, [data-theme]": {
    ...Object.fromEntries(Object.entries(BJORK_TOKENS).map(([k, v]) => [`--${k}`, v])),
    ...Object.fromEntries(BJORK_SHADOWS.map((k) => [`--${k}`, "none"])),
  },
  ".bjork-range::-webkit-slider-thumb": { appearance: "none", width: "16px", height: "8px", border: "0", "border-radius": "999px", background: "var(--bjork-thumb)" },
  ".bjork-range::-moz-range-thumb": { width: "16px", height: "8px", border: "0", "border-radius": "999px", background: "var(--bjork-thumb)" },
  ".bjork-layered-button-accent, .bjork-layered-button-raised": { position: "relative", appearance: "none", overflow: "hidden", border: "0", "border-radius": "8px", transition: "filter 150ms ease-out" },
  ".bjork-layered-button-accent": { background: "var(--primary)", color: "var(--primary-foreground)" },
  ".bjork-layered-button-raised": { background: "var(--surface-2)", color: "var(--foreground)" },
  "@media (hover: hover)": { ".bjork-layered-button-accent:hover, .bjork-layered-button-raised:hover": { filter: "brightness(1.06)" } },
};

/** The same stylesheet as CSS text, for the site (styles/bjork.css). */
export function cssText(rules = bjorkCss, indent = "") {
  return Object.entries(rules)
    .map(([selector, body]) => {
      const inner = Object.entries(body)
        .map(([k, v]) => (typeof v === "object" ? cssText({ [k]: v }, `${indent}  `) : `${indent}  ${k}: ${v};`))
        .join("\n");
      return `${indent}${selector} {\n${inner}\n${indent}}`;
    })
    .join("\n");
}

/** _core/palette.ts for Dahomey: the colours canvases and WebGL draw with, read from Dahomey's tokens. */
export const dahomeyPalette = `export type BjorkTone = "dark" | "light";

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
  const value = getComputedStyle(document.documentElement).getPropertyValue(\`--\${name}\`).trim();
  return /^#[0-9a-f]{3,8}$/i.test(value) || /^rgba?\\(/.test(value) ? value : FALLBACK[tone][name];
}

function rgb(color: string): [number, number, number] {
  if (color.startsWith("#")) {
    const h = color.length === 4 ? color.slice(1).split("").map((c) => c + c).join("") : color.slice(1, 7);
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const [r = 0, g = 0, b = 0] = (color.match(/[\\d.]+/g) ?? []).map(Number);
  return [r, g, b];
}

function alpha(tone: BjorkTone, name: Token, a: number): string {
  const [r, g, b] = rgb(token(tone, name));
  return \`rgba(\${r},\${g},\${b},\${a})\`;
}

function blend(tone: BjorkTone, name: Token, into: Token, t: number): string {
  const [r1, g1, b1] = rgb(token(tone, name));
  const [r2, g2, b2] = rgb(token(tone, into));
  const m = (x: number, y: number) => Math.round(x * t + y * (1 - t));
  return \`rgb(\${m(r1, r2)},\${m(g1, g2)},\${m(b1, b2)})\`;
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
`;

/** _core/surface.ts for Dahomey: the pinned-tone surface tokens point at Dahomey's, shadows are none. */
const SURFACE_KEYS = {
  surface: "bjork-surface", surfaceMuted: "bjork-surface-muted", surfaceHover: "bjork-surface-hover", surfaceActive: "bjork-surface-active",
  panel: "bjork-panel", menu: "bjork-menu", field: "bjork-field", fieldMuted: "bjork-field-muted", fieldInset: "bjork-field-inset",
  border: "bjork-border", borderMuted: "bjork-border-muted", borderStrong: "bjork-border-strong",
};
export function dahomeySurface(code) {
  let out = code.replace(/(\b(\w+)\s*:\s*)"[^"]*"/g, (whole, head, key) => {
    if (/^shadow/.test(key)) return `${head}"none"`;
    return SURFACE_KEYS[key] ? `${head}"${BJORK_TOKENS[SURFACE_KEYS[key]]}"` : whole;
  });
  out = out.replace(/\/\/ The library surface[^\n]*\n/, "// The library surface, defined from Dahomey's tokens (the same for both tones: Dahomey's tokens carry the mode).\n");
  if (/#[0-9a-f]{3,8}|rgba\(/i.test(out.slice(out.indexOf("BJORK_SURFACE"), out.indexOf("surfaceVars")))) throw new Error("bjork surface.ts: a literal colour is left");
  return out;
}

/** _core/dahomey-theme.ts: next-themes' useTheme, read from Dahomey's <html data-theme>. */
export const themeHook = `"use client";

import { useSyncExternalStore } from "react";

// Dahomey keeps the mode on <html data-theme="dark|light">. This hook answers what BJORK's code
// asks next-themes for (resolvedTheme, theme), and setTheme writes the same attribute.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => observer.disconnect();
}

function getMode() {
  const root = document.documentElement;
  if (root.dataset.theme === "light" || root.dataset.theme === "dark") return root.dataset.theme;
  return root.classList.contains("dark") ? "dark" : "light";
}

export function useTheme() {
  const mode = useSyncExternalStore(subscribe, getMode, () => "dark");
  return {
    theme: mode,
    resolvedTheme: mode,
    setTheme: (next: string) => {
      if (next === "light" || next === "dark") document.documentElement.dataset.theme = next;
    },
  };
}
`;

/** _core/haptics.ts: web-haptics' trigger, as the Vibration API (silent where it does not exist). */
export const haptics = `"use client";

// A short vibration on devices that have the Vibration API; nothing elsewhere.
export type HapticInput = number | number[] | "light" | "medium" | "heavy" | "success" | "warning" | "error" | "selection" | string;
export type TriggerOptions = { intensity?: number };

const PATTERNS: Record<string, number | number[]> = { light: 8, selection: 6, medium: 14, heavy: 22, success: [10, 40, 14], warning: [16, 50, 16], error: [24, 40, 24] };

export function useWebHaptics() {
  return {
    trigger: async (pattern: HapticInput = "light", _options?: TriggerOptions) => {
      const value = typeof pattern === "string" ? (PATTERNS[pattern] ?? 8) : pattern;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(value);
    },
  };
}
`;

/**
 * previews/demo-shell.tsx: the stand-in for BJORK's gallery chrome. The demo pages wrap their scene in
 * an option panel, code tabs and capture frames; here the scene renders alone, in its default state.
 */
export const demoShell = `"use client";

import type { ReactNode } from "react";

// BJORK's demo pages render their scene inside the site's gallery shell (options, code, capture
// frames). Dahomey shows the scene on its own: these keep the pages' API and render only the scene.

type Item = { slug: string; title: string; collection: string; description?: string };

export function getGalleryItem(slug: string): Item {
  return { slug, title: slug, collection: "" };
}

type ShellProps = { children?: ReactNode; [prop: string]: unknown };

export function SimpleComponentDemoPage({ children }: ShellProps) {
  return <div className="flex w-full min-w-0 items-center justify-center">{children}</div>;
}

export function ComponentDemoShell({ children }: ShellProps) {
  return <div className="flex w-full min-w-0 items-center justify-center">{children}</div>;
}

// Option controls live in BJORK's side panel; the scene keeps its default state.
export function ShellRange(_props: { label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void; [prop: string]: unknown }) {
  return null;
}
export function ShellSegmented<T extends string | number>(_props: { label: string; value: T; onChange: (value: T) => void; options: readonly { label: string; value: T }[]; [prop: string]: unknown }) {
  return null;
}
export function ShellSwitch(_props: { label: string; checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  return null;
}
export function ShellActions(_props: { label?: string; children: ReactNode }) {
  return null;
}

export interface MarketingBlockDemoRender {
  isPreview: boolean;
  isFull: boolean;
}

export function MarketingBlockDemo({ render }: { render: (state: MarketingBlockDemoRender) => ReactNode; [prop: string]: unknown }) {
  return <div className="w-full">{render({ isPreview: false, isFull: false })}</div>;
}

export function AppBlockFrame({ children }: { children: (context: { isPreview: boolean; theme: "auto" | "light" | "dark" }) => ReactNode; [prop: string]: unknown }) {
  return <div className="h-[760px] w-full overflow-hidden rounded-[12px]">{children({ isPreview: false, theme: "auto" })}</div>;
}
`;

/** cards/card-kit.tsx: its own tone palette (CSS custom property values only) points at the --bjork-* tokens. */
const CARD_KEYS = {
  card: "bjork-card", raised: "bjork-card-raised", inset: "bjork-card-inset", hover: "bjork-card-hover", border: "bjork-border",
  borderStrong: "bjork-border-strong", hair: "bjork-hair", text: "bjork-text", textMedium: "bjork-text-medium", textMuted: "bjork-text-muted",
  textSoft: "bjork-text-soft", textFaint: "bjork-text-faint", accent: "bjork-accent", accentInk: "bjork-accent-ink", accentFill: "bjork-accent-fill",
  accentFillHover: "bjork-accent-fill-hover", accentFg: "bjork-accent-foreground", accentSoft: "bjork-accent-soft", accentMuted: "bjork-accent-muted",
  success: "bjork-success", successSoft: "bjork-success-soft", warning: "bjork-warning", warningSoft: "bjork-warning-soft", error: "bjork-error",
  errorSoft: "bjork-error-soft", track: "bjork-track",
};
export function dahomeyCardTokens(code) {
  const start = code.indexOf("CARD_TOKENS");
  const end = code.indexOf("} as const;", start);
  if (start < 0 || end < 0) throw new Error("bjork card-kit: CARD_TOKENS not found");
  const body = code
    .slice(start, end)
    .replace(/(\b(\w+)\s*:\s*)\n?\s*"[^"]*"/g, (whole, head, key) => (/shadow/i.test(key) ? `${head}"none"` : CARD_KEYS[key] ? `${head}"${BJORK_TOKENS[CARD_KEYS[key]]}"` : whole));
  if (/#[0-9a-f]{3,8}"|rgba\(/i.test(body)) throw new Error("bjork card-kit: a literal colour is left");
  return code.slice(0, start) + body + code.slice(end);
}

/**
 * BJORK's literal colours in class names (`bg-[#121212]`, `border-[#f1e8dc]`, `text-[#ec5c13]/12`) onto
 * Dahomey's tokens, by role: its warm near-neutrals become surfaces, lines and text; its orange becomes
 * --primary. Literal colours outside class names (canvas code) are left to the palette and the theme mapping.
 */
export function mapBjorkLiterals(code) {
  return code.replace(/(?<![\w-])((?:[\w-]+:)*!?)(bg|text|border(?:-[trblxy])?|divide|ring|outline|fill|stroke|decoration|caret|accent|placeholder|from|via|to)-\[#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\]/g, (whole, variants, util, hex) => {
    const h = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const chroma = max - min;
    let token = null;
    if (chroma > 0.3 && r > g && g >= b) token = "primary"; // BJORK's orange family
    else if (chroma < 0.13) {
      if (/^(text|fill|stroke|decoration|caret|placeholder)$/.test(util)) token = l > 0.82 || l < 0.18 ? "foreground" : "muted-foreground";
      else if (/^(border|divide|ring|outline)/.test(util)) token = (l > 0.18 && l < 0.3) || (l > 0.78 && l < 0.87) ? "input" : "border";
      else if (l < 0.06) token = "background";
      else if (l < 0.085 || l > 0.98) token = "card";
      else if (l < 0.115 || l > 0.95) token = "surface-2";
      else if (l < 0.22 || l > 0.86) token = "surface-3";
      else token = "muted-foreground";
    }
    return token ? `${variants}${util}-[var(--${token})]` : whole;
  });
}

/** BJORK's sample people become neutral French names (and their e-mail handles follow). */
const PEOPLE = {
  "Rhea Castillo": "Aïcha Bello", "Sophia Morgan": "Koffi Mensah", "Michael Carter": "Awa Diallo", "Maya Okafor": "Yao Kouassi",
  "Lily Hernandez": "Fatou Ndiaye", "John Davis": "Sèna Houngbo", "Isabella Lopez": "Mariam Traoré", "Emily Thompson": "Kodjo Agbeko",
  "David Anderson": "Nadia Sow", "Christopher Wilson": "Ibrahim Cissé", "Andy Shepard": "Léa Dossou", "Rowan Ellis": "Malik Adjovi",
  "Sofia Marchetti": "Inès Kpadé", "Priya Raman": "Rodrigue Zinsou", "Michael Baumgardner": "Théo Akakpo", "Maren Okafor": "Amina Sanni",
  "Lena Brandt": "Jonas Hounkpè", "Kenji Moriyama": "Clarisse Tossou", "Jonah Lindqvist": "Paul Agossou", "Daniel Achterberg": "Rachida Alao",
  "Adaeze Nwosu": "Hugo Dagba", "Ines Albrecht": "Nafi Bah", "Dev Raman": "Yannick Kiki", "Elodie Garnier": "Sarah Fagla",
  "Jonas Weber": "Bintou Keïta", "Sophie Bennett": "Chloé Ahouansou", "Sarah Johnson": "Olivia Gbaguidi", "Marisol Vane": "Lina Quenum",
};
const ascii = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function neutralPeople(code) {
  let out = code;
  for (const [from, to] of Object.entries(PEOPLE)) {
    const [f, l] = from.split(" ");
    const [tf, tl] = to.split(" ");
    out = out
      .split(from).join(to)
      .split(`${f.toLowerCase()}.${l.toLowerCase()}`).join(`${ascii(tf)}.${ascii(tl)}`)
      .split(`${f[0].toLowerCase()}.${l.toLowerCase()}`).join(`${ascii(tf)[0]}.${ascii(tl)}`)
      .split(`${f[0].toLowerCase()}${l.toLowerCase()}@`).join(`${ascii(tf)[0]}${ascii(tl)}@`);
  }
  return out.replace(/@gmail\.com/g, "@example.com").replace(/https:\/\/isaiahbjork\.com\//g, "https://example.com/");
}
