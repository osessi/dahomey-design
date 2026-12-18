"use client"

/**
 * Paint Roller Loader, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useLocale } from "./kit/locale"
import type { CSSProperties } from "react"
import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import { PaintRollerLoader } from "../ui/paint-roller-loader"

const en = {
  loading: "Loading",
  preparing: "Preparing your workspace",
  repainting: "Applying the new theme",
}

const content: Dict<typeof en> = {
  en,
  
}

export function PaintRollerLoaderDemo() {
  const t = content[useLocale() as Locale]
  return <PaintRollerLoader size={220} label={t.preparing} />
}

export function PaintRollerLoaderSizesDemo() {
  const t = content[useLocale() as Locale]
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <PaintRollerLoader size={80} srLabel={t.loading} />
      <PaintRollerLoader size={140} srLabel={t.loading} duration={1800} />
      <PaintRollerLoader size={200} srLabel={t.loading} duration={3200} />
    </div>
  )
}

export function PaintRollerLoaderColorsDemo() {
  const t = content[useLocale() as Locale]
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <PaintRollerLoader
        size={140}
        srLabel={t.loading}
        style={{ "--paint-roller-color": "var(--brand-2)" } as CSSProperties}
      />
      <PaintRollerLoader
        size={140}
        label={t.repainting}
        style={
          {
            "--paint-roller-color": "var(--brand-3)",
            "--paint-roller-frame": "var(--muted-foreground)",
          } as CSSProperties
        }
      />
    </div>
  )
}
