/**
 * Klar, lib/token-color.ts, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/* Resolves the colour names Klar's canvas charts ask for ('--blue', '--surface'…) to Dahomey's
   tokens, as the browser computes them inside the chart (any mode or theme), as an rgba() string. */
const TOKENS: Record<string, string> = {
  "--outer": "var(--background)",
  "--frame": "var(--background)",
  "--panel": "var(--surface-1)",
  "--surface-4": "var(--surface-3)",
  "--surface-3": "var(--surface-3)",
  "--surface-2": "var(--surface-2)",
  "--surface": "var(--surface-1)",
  "--border-strong": "var(--input)",
  "--border": "var(--border)",
  "--fg-4": "color-mix(in srgb, var(--muted-foreground) 60%, transparent)",
  "--fg-3": "var(--muted-foreground)",
  "--fg-2": "color-mix(in srgb, var(--foreground) 78%, transparent)",
  "--fg": "var(--foreground)",
  "--invert-fg": "var(--background)",
  "--invert": "var(--foreground)",
  "--accent-fg": "var(--primary-foreground)",
  "--accent": "var(--primary)",
  "--blue": "var(--primary)",
  "--violet": "var(--brand-2)",
  "--teal": "var(--brand-3)",
  "--green": "var(--brand-3)",
  "--red": "var(--destructive)",
  "--orange": "color-mix(in srgb, var(--primary) 55%, var(--foreground))",
  "--amber": "color-mix(in srgb, var(--primary) 45%, var(--brand-3))",
  "--lime": "color-mix(in srgb, var(--brand-3) 60%, var(--foreground))",
  "--pink": "color-mix(in srgb, var(--brand-2) 55%, var(--destructive))",
  "--sky": "color-mix(in srgb, var(--brand-2) 50%, var(--brand-3))",
  "--hatch": "color-mix(in srgb, var(--foreground) 8%, transparent)",
  "--dots": "color-mix(in srgb, var(--foreground) 10%, transparent)"
}

let ctx: CanvasRenderingContext2D | null = null

export function tokenColor(el: Element, name: string): string {
  const probe = document.createElement('span')
  probe.style.color = TOKENS[name] ?? `var(${name})`
  el.appendChild(probe)
  const css = getComputedStyle(probe).color
  probe.remove()
  if (!ctx) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    ctx = canvas.getContext('2d', { willReadFrequently: true })
  }
  if (!ctx) return css
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`
}
