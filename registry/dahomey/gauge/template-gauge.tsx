"use client"

/**
 * Modèles de jauges, from Gauge UI (https://www.gauge-ui.dev).
 * Copyright (c) 2026 Thordur. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo, useSyncExternalStore } from "react"

import { AnimatedGauge } from "./animated-gauge"
import { gaugeTemplates, templatePreview } from "./lib/gauge-templates"

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)")
const subscribe = (onChange: () => void) => {
  const query = reducedMotion()
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** One of the Studio's templates, by id: drawn by the Studio's renderer and played as the site's hero plays one. */
export function TemplateGauge({ template = "speedometer" }: { template?: string }) {
  const { spec, value } = useMemo(() => {
    const found = gaugeTemplates.find((t) => t.id === template) ?? gaugeTemplates[0]
    return templatePreview(found)
  }, [template])
  const still = useSyncExternalStore(subscribe, () => reducedMotion().matches, () => true)

  return (
    <div className="mx-auto flex h-52 w-full max-w-[280px] items-center justify-center">
      <AnimatedGauge spec={spec} value={value} mode={still ? "manual" : "wander"} period={1.8} amplitude={0.3} playIn={0} />
    </div>
  )
}
