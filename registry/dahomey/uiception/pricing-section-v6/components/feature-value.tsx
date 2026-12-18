/**
 * Tarifs avec tableau comparatif rayé, from uiception (https://uiception.com).
 * Copyright (c) 2026 Jeffery Pippitt. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CheckIcon, XIcon } from "lucide-react"

import type { FeatureValue as FeatureValueType } from "../lib/pricing-plans"

type FeatureValueProps = {
  value: FeatureValueType
}

export default function FeatureValue({ value }: FeatureValueProps) {
  if (typeof value === "string") {
    return (
      <span className="text-xs font-medium text-foreground sm:text-sm">
        {value}
      </span>
    )
  }

  if (value) {
    return (
      <span className="inline-flex size-4 items-center justify-center rounded-full border border-brand-3/50 text-brand-3">
        <CheckIcon aria-hidden className="size-2.5" strokeWidth={3} />
        <span className="sr-only">Included</span>
      </span>
    )
  }

  return (
    <span className="inline-flex size-4 items-center justify-center rounded-full border border-destructive/50 text-destructive">
      <XIcon aria-hidden className="size-2.5" strokeWidth={3} />
      <span className="sr-only">Not included</span>
    </span>
  )
}
