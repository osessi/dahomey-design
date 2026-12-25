"use client"

/**
 * threecn, hooks/use-shadcn-theme.ts, from threecn (https://threecn.dev).
 * Copyright (c) 2026 Leonel Ngoya. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import { Color, SRGBColorSpace } from "three"

/**
 * The set of theme-derived colors exposed to R3F scenes.
 * Every value is a live `THREE.Color`, ready to assign to a material.
 */
export type ShadcnThemeColors = {
  primaryColor: Color
  primaryForegroundColor: Color
  bgColor: Color
  foregroundColor: Color
  borderColor: Color
  mutedColor: Color
  accentColor: Color
  /** Second brand color, for scenes that oppose two sides. */
  secondColor: Color
  isDark: boolean
}

type ColorKey = Exclude<keyof ShadcnThemeColors, "isDark">

/** CSS custom properties read from the root element. */
const CSS_VARS: Record<ColorKey, string> = {
  primaryColor: "--primary",
  primaryForegroundColor: "--primary-foreground",
  bgColor: "--background",
  foregroundColor: "--foreground",
  borderColor: "--border",
  mutedColor: "--muted-foreground",
  accentColor: "--accent",
  secondColor: "--brand-2",
}

/** Neutral defaults used until the DOM is available. */
function createDefaults(): ShadcnThemeColors {
  const grey = (l: number) => new Color().setHSL(0, 0, l)
  return {
    primaryColor: grey(0.6),
    primaryForegroundColor: grey(0.98),
    bgColor: grey(0.05),
    foregroundColor: grey(0.98),
    borderColor: grey(0.16),
    mutedColor: grey(0.65),
    accentColor: grey(0.16),
    secondColor: grey(0.8),
    isDark: true,
  }
}

/** Matches a bare shadcn HSL triplet, e.g. "263 70% 50%" (optional "/ alpha"). */
const HSL_TRIPLET = /^-?[\d.]+\s+-?[\d.]+%\s+-?[\d.]+%(\s*\/\s*[\d.]+%?)?$/

let probe: CanvasRenderingContext2D | null | undefined
function getProbe(): CanvasRenderingContext2D | null {
  if (probe !== undefined) return probe
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  return (probe = canvas.getContext("2d", { willReadFrequently: true }))
}

/**
 * Resolves any CSS color (hex, `oklch()`, `color-mix()`, bare HSL triplets…) by
 * painting one pixel with it and reading the pixel back. A translucent color
 * (`--border` often is) is composited over the page background, so the scene
 * gets the shade people actually see.
 */
function readColor(raw: string, under: string, fallback: Color): Color {
  const value = raw.trim()
  const ctx = getProbe()
  if (!value || !ctx) return fallback
  const css = (v: string) => (HSL_TRIPLET.test(v) ? `hsl(${v})` : v)
  if (!CSS.supports("color", css(value))) return fallback
  ctx.fillStyle = css(under)
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = css(value)
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace)
}

function readColors(previous: ShadcnThemeColors): ShadcnThemeColors {
  const styles = getComputedStyle(document.documentElement)
  const under = styles.getPropertyValue(CSS_VARS.bgColor).trim() || "#fff"
  const next = { ...previous }
  for (const key of Object.keys(CSS_VARS) as ColorKey[]) {
    next[key] = readColor(
      styles.getPropertyValue(CSS_VARS[key]),
      under,
      previous[key]
    )
  }
  // The page is dark when its background is, whatever attribute or class says so.
  const { r, g, b } = next.bgColor
  next.isDark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18
  return next
}

export type ThemeMode = "auto" | "light" | "dark"

/**
 * Bridges your shadcn/ui CSS variables into Three.js.
 *
 * - Reads `--primary`, `--background`, `--border`, ... on mount.
 * - Watches the root element and re-reads when its theme changes (`.dark`,
 *   `data-theme`, `data-preset`, inline variables, or the system setting).
 * - SSR-safe: returns neutral defaults until the DOM is ready.
 *
 * @param mode `"auto"` (default) tracks the document theme. `"light"` / `"dark"`
 *   force a palette.
 */
export function useShadcnTheme(mode: ThemeMode = "auto"): ShadcnThemeColors {
  const [colors, setColors] = React.useState<ShadcnThemeColors>(createDefaults)

  React.useEffect(() => {
    const read = () =>
      setColors((prev) =>
        mode === "auto" ? readColors(prev) : readForcedMode(mode, prev)
      )
    read()
    if (mode !== "auto") return

    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-preset"],
    })
    const system = window.matchMedia("(prefers-color-scheme: dark)")
    system.addEventListener("change", read)
    return () => {
      observer.disconnect()
      system.removeEventListener("change", read)
    }
  }, [mode])

  return colors
}

/**
 * Read the palette as it would appear under a forced light/dark mode: switch the
 * root element, read, and switch back in the same synchronous block, so the
 * browser never paints the intermediate state.
 */
function readForcedMode(
  mode: "light" | "dark",
  previous: ShadcnThemeColors
): ShadcnThemeColors {
  const root = document.documentElement
  const wasDark = root.classList.contains("dark")
  const wasTheme = root.getAttribute("data-theme")
  root.classList.toggle("dark", mode === "dark")
  if (wasTheme !== null) root.setAttribute("data-theme", mode)
  const result = readColors(previous)
  root.classList.toggle("dark", wasDark)
  if (wasTheme !== null) root.setAttribute("data-theme", wasTheme)
  return result
}
