"use client";

/**
 * Klar scenes, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useSyncExternalStore, type ReactNode } from 'react'
import { ThemeScope } from '../ThemeScope'

const subscribe = (cb: () => void) => {
  const o = new MutationObserver(cb)
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
  return () => o.disconnect()
}
const read = () => (document.documentElement.dataset.theme === 'dark' || document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** A Klar scene in Dahomey's mode: Klar's light/dark context follows the page. */
export function KlarScope({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, read, () => 'light' as const)
  return <ThemeScope theme={theme} className="h-full w-full text-left">{children}</ThemeScope>
}
