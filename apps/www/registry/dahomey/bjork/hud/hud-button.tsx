"use client"

/**
 * HUD button, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { motion, useReducedMotion } from "motion/react"
import type React from "react"
import type { CSSProperties } from "react"
import { useState } from "react"
import { useIsDarkTheme } from "../hooks/use-is-dark-theme"
import { BJORK_SURFACE } from "../_core/surface"

export type HudButtonVariant = "primary" | "secondary" | "ghost"

interface HudButtonProps {
  children: React.ReactNode
  /**
   * primary: ember fill (deep rust with light labels in light mode).
   * secondary: the canon surface with a #232323 border and inset light.
   * ghost: text only, lifts onto a surface on hover.
   */
  variant?: HudButtonVariant
  /** Kept for existing call sites. Both values now draw the same shape family. */
  style?: "style1" | "style2"
  size?: "small" | "default" | "large"
  onClick?: () => void
  delay?: number
  enableAnimations?: boolean
}

const SIZES = {
  small: { height: 32, padX: 12, fontSize: 11, tracking: "0.12em" },
  default: { height: 40, padX: 18, fontSize: 12, tracking: "0.14em" },
  large: { height: 52, padX: 26, fontSize: 13, tracking: "0.16em" },
} as const

const RADIUS = 12

interface Tokens {
  ink: string
  bg: string
  hoverBg: string
  border: string
  hoverBorder: string
  shadow: string
  hoverShadow: string
  tick: string
  tickHover: string
  scan: string
}

function tokensFor(variant: HudButtonVariant, isDark: boolean): Tokens {
  if (isDark) {
    const surface = BJORK_SURFACE.dark
    if (variant === "primary") {
      return {
        ink: "#140803",
        bg: "var(--primary)",
        hoverBg: "var(--primary)",
        border: "var(--primary)",
        hoverBorder: "var(--primary)",
        shadow: "none",
        hoverShadow: "none",
        tick: "rgba(20, 8, 3, 0.5)",
        tickHover: "rgba(20, 8, 3, 0.9)",
        scan: "rgba(20, 8, 3, 0.1)",
      }
    }
    if (variant === "secondary") {
      return {
        ink: "#ededed",
        bg: surface.surfaceHover,
        hoverBg: surface.surfaceActive,
        border: surface.border,
        hoverBorder: surface.borderStrong,
        shadow: surface.shadowSurface,
        hoverShadow: surface.shadowSurface,
        tick: "rgba(237, 237, 237, 0.34)",
        tickHover: "var(--primary)",
        scan: "rgba(237, 237, 237, 0.035)",
      }
    }
    return {
      ink: "rgba(237, 237, 237, 0.72)",
      bg: "transparent",
      hoverBg: surface.surfaceHover,
      border: "transparent",
      hoverBorder: surface.border,
      shadow: "none",
      hoverShadow: surface.shadowSoft,
      tick: "transparent",
      tickHover: "var(--primary)",
      scan: "rgba(237, 237, 237, 0.03)",
    }
  }

  const surface = BJORK_SURFACE.light
  if (variant === "primary") {
    return {
      ink: "#fff8f0",
      bg: "var(--primary)",
      hoverBg: "var(--primary)",
      border: "var(--primary)",
      hoverBorder: "var(--primary)",
      shadow: "none",
      hoverShadow: "none",
      tick: "rgba(255, 248, 240, 0.6)",
      tickHover: "#fff8f0",
      scan: "rgba(255, 248, 240, 0.09)",
    }
  }
  if (variant === "secondary") {
    return {
      ink: "#171717",
      bg: surface.surface,
      hoverBg: surface.surfaceHover,
      border: surface.borderStrong,
      hoverBorder: "var(--primary)",
      shadow: surface.shadowSurface,
      hoverShadow: surface.shadowSurface,
      tick: "rgba(23, 23, 23, 0.3)",
      tickHover: "var(--primary)",
      scan: "color-mix(in srgb, var(--primary) 5%, transparent)",
    }
  }
  return {
    ink: "rgba(23, 23, 23, 0.72)",
    bg: "transparent",
    hoverBg: surface.surfaceHover,
    border: "transparent",
    hoverBorder: surface.border,
    shadow: "none",
    hoverShadow: surface.shadowSoft,
    tick: "transparent",
    tickHover: "var(--primary)",
    scan: "color-mix(in srgb, var(--primary) 4%, transparent)",
  }
}

type Corner = "tl" | "tr" | "bl" | "br"

// Corner ticks sit inside the 1px border and draw the HUD bracket.
const TICKS: Record<Corner, CSSProperties> = {
  tl: { top: 4, left: 4, borderWidth: "1px 0 0 1px" },
  tr: { top: 4, right: 4, borderWidth: "1px 1px 0 0" },
  bl: { bottom: 4, left: 4, borderWidth: "0 0 1px 1px" },
  br: { bottom: 4, right: 4, borderWidth: "0 1px 1px 0" },
}

export function HudButton({
  children,
  variant = "primary",
  size = "default",
  onClick,
  delay = 0,
  enableAnimations = true,
}: HudButtonProps) {
  const shouldReduceMotion = useReducedMotion()
  const shouldAnimate = enableAnimations && !shouldReduceMotion
  const [isHovered, setIsHovered] = useState(false)
  const isDark = useIsDarkTheme()

  const t = tokensFor(variant, isDark)
  const s = SIZES[size]
  const ease = shouldAnimate ? "200ms ease-out" : "0ms"

  const buttonStyle: CSSProperties = {
    height: s.height,
    padding: `0 ${s.padX}px`,
    borderRadius: RADIUS,
    fontSize: s.fontSize,
    letterSpacing: s.tracking,
    color: t.ink,
    background: isHovered ? t.hoverBg : t.bg,
    border: `1px solid ${isHovered ? t.hoverBorder : t.border}`,
    boxShadow: isHovered ? t.hoverShadow : t.shadow,
    transition: `background-color ${ease}, border-color ${ease}, box-shadow ${ease}, color ${ease}`,
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      initial={shouldAnimate ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring" as const, stiffness: 380, damping: 30, mass: 0.8, delay: shouldAnimate ? delay : 0 }}
      whileHover={shouldAnimate ? { y: -1 } : undefined}
      whileTap={shouldAnimate ? { scale: 0.98 } : undefined}
      className="relative inline-flex cursor-pointer select-none items-center justify-center overflow-hidden whitespace-nowrap font-mono uppercase outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
      style={buttonStyle}
    >
      {(Object.keys(TICKS) as Corner[]).map((corner) => (
        <span
          key={corner}
          aria-hidden
          className="pointer-events-none absolute h-[5px] w-[5px] border-solid"
          style={{
            ...TICKS[corner],
            borderColor: isHovered ? t.tickHover : t.tick,
            transition: `border-color ${ease}`,
          }}
        />
      ))}

      {/* Scanline detail: fades in on hover. Static under reduced motion. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, ${t.scan} 0 1px, transparent 1px 3px)`,
          opacity: isHovered ? 1 : 0,
          transition: `opacity ${shouldAnimate ? "240ms ease-out" : "0ms"}`,
        }}
      />

      <span className="relative z-[1]">{children}</span>
    </motion.button>
  )
}
