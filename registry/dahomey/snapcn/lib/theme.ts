"use client";

/**
 * snapcn UI Core, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";
import { createContext, createElement, useContext } from "react";

export interface SnapCnTheme {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  radius: number;
  /**
   * The face every text component paints with, as a label from `fonts.ts` or a
   * CSS family the caller has loaded themselves.
   *
   * Optional and defaulted to nothing on purpose: unset, each component keeps
   * the face it was designed around, so adding this token changed no existing
   * render. Set it on `SnapCnUIProvider` and one value re-skins a whole
   * timeline — which is the only reason it lives on the theme rather than
   * staying a per-component prop.
   */
  fontFamily?: string;
}

/**
 * The shadcn token set, as concrete values.
 *
 * ## These are a mirror of `app/globals.css`, and that is the whole point
 *
 * A component we ship lands next to somebody's `Button` and `Input`, and those
 * paint from the CSS custom properties in `globals.css`. A scene that paints
 * from a *different* set of greys is a scene that clashes with the app it was
 * installed into — which is exactly what happened here: this file was written
 * first, `globals.css` was later re-skinned warm, and for a while the site and
 * the videos it sells were two different products.
 *
 * So every value below is the **literal string** from the corresponding
 * `--token` in `app/globals.css` (`:root` for light, `.dark` for dark). Hex, not
 * oklch, purely so that drift is a string comparison — if the two files ever
 * disagree again, `pnpm run check:tokens` says so and prints the pairs.
 *
 * ## Why not just read `var(--token)`?
 *
 * Because a Remotion bundle has none of the app's CSS, so `var()` resolves to
 * nothing under the headless renderer and cannot be interpolated by `mixOklch`
 * at all (see the guard in `color.ts`). Concrete values are not a shortcut here,
 * they are the only thing that survives a render. Users on a different palette
 * override via `SnapCnUIProvider` or a component's `theme` prop.
 *
 * ## `radius` is the one value that flows the other way
 *
 * `globals.css` sets `--radius: 0.28rem` *so that* its `--radius-3xl` step lands
 * on this 10 — see the note beside it there. It is not drift; do not "fix" it.
 */
export const defaultLightTheme: SnapCnTheme = {
  background: "#f8f8f5", // page — warm off-white
  foreground: "#171714", // text
  card: "#ffffff", // surface on the page
  cardForeground: "#171714",
  popover: "#ffffff",
  popoverForeground: "#171714",
  primary: "#c4521a", // accent blue
  primaryForeground: "#ffffff",
  secondary: "#efeee8", // subtle fill
  secondaryForeground: "#171714",
  muted: "#efeee8",
  mutedForeground: "#5f6058", // secondary text, leading icons
  accent: "#e6e4dc", // hover wash
  accentForeground: "#171714",
  destructive: "#d93036",
  // `globals.css` defines no --destructive-foreground; white is the only thing
  // that reads on #d92d20, and shadcn's own default agrees.
  destructiveForeground: "#ffffff",
  border: "#e4e4df", // hairline
  input: "#dcdcd6",
  ring: "#c4521a",
  radius: 12,
};

export const defaultDarkTheme: SnapCnTheme = {
  background: "#0d0e0b", // page — near-black
  foreground: "#f5f6f0", // text
  card: "#151610", // surface, a shade above the page
  cardForeground: "#f5f6f0",
  popover: "#151610",
  popoverForeground: "#f5f6f0",
  primary: "#c4521a", // the same accent blue in both modes
  primaryForeground: "#ffffff",
  secondary: "#1d1f18", // subtle fill
  secondaryForeground: "#f5f6f0",
  muted: "#1d1f18",
  mutedForeground: "#9da095", // secondary text, leading icons
  accent: "#25271f", // hover wash
  accentForeground: "#f5f6f0",
  destructive: "#e5484d",
  destructiveForeground: "#ffffff",
  border: "#22231e", // hairline — separation is borders, not shadows
  input: "#2a2b25",
  ring: "#c4521a",
  radius: 12,
};

interface SnapCnThemeContextValue {
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
}

const SnapCnThemeContext = createContext<SnapCnThemeContextValue>({});

export interface SnapCnUIProviderProps {
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
  children: ReactNode;
}

export function SnapCnUIProvider({
  theme,
  mode,
  children,
}: SnapCnUIProviderProps) {
  return createElement(
    SnapCnThemeContext.Provider,
    { value: { theme, mode } },
    children,
  );
}

export function useSnapCnTheme(
  override?: Partial<SnapCnTheme>,
  modeOverride?: "light" | "dark",
): SnapCnTheme {
  const ctx = useContext(SnapCnThemeContext);
  const mode = modeOverride ?? ctx.mode ?? "light";
  const base = mode === "dark" ? defaultDarkTheme : defaultLightTheme;
  return { ...base, ...ctx.theme, ...override };
}
