"use client"

/**
 * use-in-view, from Gauge UI (https://www.gauge-ui.dev).
 * Copyright (c) 2026 Thordur. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState, type RefObject } from "react"

export const useInView = (target: RefObject<Element | null>) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = target.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting)
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [target])

  return visible
}
