"use client"

/**
 * BJORK UI, hooks/use-is-dark-theme.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react"
import { useTheme } from "../_core/dahomey-theme"

/**
 * Hydration-safe dark flag for components that paint SVG or inline colors.
 *
 * The server and the first client render both report dark (the default look).
 * The real theme is applied after mount. Reading `resolvedTheme` during the
 * first client render makes React keep the server-rendered attributes on
 * light pages, which leaves dark-only strokes and fills in place.
 */
export function useIsDarkTheme(): boolean {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return mounted ? resolvedTheme !== "light" : true
}
