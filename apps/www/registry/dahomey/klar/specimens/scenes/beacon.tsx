/**
 * Klar, specimens/scenes/beacon.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { useState } from 'react'
import { cn } from '../../lib/cn'
import { JourneyFlow } from '../../dashboards/beacon/JourneyFlow'
import { IMPACT_C, ProgressMatrix } from '../../dashboards/beacon/ProgressMatrix'
import { Frame } from './shared'

export function SpecJourneyFlow() {
  return (
    <Frame center>
      <JourneyFlow height={330} />
    </Frame>
  )
}

export function SpecProgressMatrix() {
  const [total, setTotal] = useState(true)
  const [impact, setImpact] = useState(true)
  return (
    <Frame>
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-[13px] text-muted-foreground">Revenue from newly activated accounts</span>
        <div className="flex gap-1.5">
          {[
            ['Total', total, 'var(--primary)', () => setTotal((v) => !v)],
            ['Impact', impact, IMPACT_C, () => setImpact((v) => !v)],
          ].map(([label, on, color, toggle]) => (
            <button
              key={label as string}
              type="button"
              onClick={toggle as () => void}
              aria-pressed={on as boolean}
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors',
                on ? 'border-input bg-surface-3 text-foreground' : 'border-border text-muted-foreground',
              )}
            >
              <span className="size-2 rounded-[2px]" style={{ background: on ? (color as string) : 'color-mix(in srgb, var(--muted-foreground) 60%, transparent)' }} />
              {label as string}
            </button>
          ))}
        </div>
      </div>
      <ProgressMatrix showTotal={total} showImpact={impact} />
    </Frame>
  )
}

/** Atlas id → specimen, for everything this module draws. */
export const renders: Record<string, () => ReactNode> = {
  'journey-flow': SpecJourneyFlow,
  'progress-matrix': SpecProgressMatrix,
}
