// Shared pieces Crucible items get in Dahomey (used by sources/crucible.mjs).

/**
 * Canvas code cannot read CSS variables: this kit resolves Dahomey's tokens to rgb at run time, and
 * tells a component when the mode, the theme or a custom palette changes, so a canvas repaints in the
 * page's colours. The fallbacks are Dahomey's dark defaults (server render, first paint).
 */
export const CANVAS_TOKENS_KIT = `"use client";

import * as React from "react";

export type TokenName = "background" | "foreground" | "muted-foreground" | "surface-1" | "surface-2" | "surface-3" | "border" | "primary" | "primary-foreground" | "brand-2" | "brand-3" | "destructive";

const FALLBACK: Record<TokenName, [number, number, number]> = {
  background: [13, 14, 11],
  foreground: [245, 246, 240],
  "muted-foreground": [157, 160, 149],
  "surface-1": [21, 22, 16],
  "surface-2": [29, 31, 24],
  "surface-3": [37, 39, 31],
  border: [48, 50, 42],
  primary: [196, 82, 26],
  "primary-foreground": [255, 255, 255],
  "brand-2": [124, 92, 196],
  "brand-3": [61, 154, 139],
  destructive: [229, 72, 77],
};

let probe: CanvasRenderingContext2D | null = null;

/** A token as [r, g, b], whatever colour syntax the theme writes it in. */
export function tokenRgb(name: TokenName): [number, number, number] {
  if (typeof document === "undefined") return FALLBACK[name];
  const value = getComputedStyle(document.documentElement).getPropertyValue(\`--\${name}\`).trim();
  if (!value) return FALLBACK[name];
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return FALLBACK[name];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/** A token as a canvas colour, with an optional opacity. */
export function tokenColor(name: TokenName, alpha = 1): string {
  const [r, g, b] = tokenRgb(name);
  return alpha >= 1 ? \`rgb(\${r},\${g},\${b})\` : \`rgba(\${r},\${g},\${b},\${alpha})\`;
}

/** A token as a hex string, for components that take hex colours. */
export function tokenHex(name: TokenName): string {
  return \`#\${tokenRgb(name).map((c) => c.toString(16).padStart(2, "0")).join("")}\`;
}

/** Whether the page is in its light mode. */
export function isLightMode(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.theme === "light";
}

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-preset", "style", "class"] });
  return () => observer.disconnect();
}

function snapshot() {
  const root = document.documentElement;
  return [root.dataset.theme, root.dataset.preset, root.getAttribute("style"), root.className].join("|");
}

/** Changes whenever the mode, the theme or the palette changes: use it as an effect dependency. */
export function useTokenVersion(): string {
  return React.useSyncExternalStore(subscribe, snapshot, () => "server");
}
`;
