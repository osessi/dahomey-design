/**
 * Klar, dashboards/orbit/SprintDial.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { polar } from '../../charts/radial'
import { ChartDataTable } from '../../charts/a11y'

/** Flat row for CSV export. */
// oxlint-disable-next-line react/only-export-components -- CSV helper ships next to its chart
export function sprintDialToRows(value: number, label = 'Focus goal'): Record<string, unknown>[] {
  return [{ metric: label, percentOfGoal: Math.round(value * 100) }]
}

/**
 * Compact ticked dial: 270° of ticks, filled to value, with % in the middle.
 * Static (no interaction); one value, so any size from ~48px up works.
 */
export function SprintDial({ value, size = 76, ariaLabel = 'Focus goal' }: { value: number; size?: number; ariaLabel?: string }) {
  const c = size / 2
  const n = 36
  const start = Math.PI * 0.75
  const sweep = Math.PI * 1.5
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`${ariaLabel}: ${Math.round(value * 100)}% of goal`}>
      <svg width={size} height={size} aria-hidden>
        {Array.from({ length: n + 1 }, (_, i) => {
          const t = i / n
          const a = start + t * sweep
          const [x0, y0] = polar(c, c, c - 12, a)
          const [x1, y1] = polar(c, c, c - 3, a)
          const on = t <= value
          return (
            <line
              key={i}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              strokeWidth={2}
              strokeLinecap="round"
              stroke={on ? `color-mix(in oklab, var(--primary) ${40 + t * 60}%, var(--brand-2))` : 'var(--surface-3)'}
            />
          )
        })}
        {/* Export-only copy of the centre label. */}
        <g className="hidden" aria-hidden>
          <text x={c} y={c + 2} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--foreground)">
            {Math.round(value * 100)}%
          </text>
          <text x={c} y={c + 14} textAnchor="middle" fontSize={9.5} fill="var(--muted-foreground)">
            of goal
          </text>
        </g>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center leading-none">
          <div className="klar-num text-[16px] font-semibold">{Math.round(value * 100)}%</div>
          <div className="mt-0.5 text-[9.5px] text-muted-foreground">of goal</div>
        </div>
      </div>
      <ChartDataTable caption={ariaLabel} columns={[{ key: 'metric', label: 'Metric' }, { key: 'percentOfGoal', label: '% of goal' }]} rows={sprintDialToRows(value, ariaLabel)} />
    </div>
  )
}
