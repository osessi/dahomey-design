'use client'

/**
 * TrendChart, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { CornerMarkers } from '../components/CornerMarkers'
import { TrendChart } from '../components/TrendChart'

const _tdFract = (x: number) => x - Math.floor(x)

const _tdNoise = (i: number, s: number) => _tdFract(Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453)

const _tdClamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

const TREND_DATA = Array.from({ length: 18 }, (_, i) => {
  const planned = _tdClamp(
    Math.round(120 + Math.sin(i / 4) * 14 + Math.sin(i / 1.7 + 1) * 9 + (_tdNoise(i, 1) - 0.5) * 26),
    78,
    150,
  )
  return {
    t: i + 1,
    planned,
    actual: Math.round(planned * (0.78 + _tdNoise(i, 2) * 0.18)),
    reserve: Math.round(20 + (_tdNoise(i, 3) - 0.5) * 5),
  }
})

export default function TrendChartDemo() {
  return (
    <div style={{ position: 'relative', background: themeColor.surface.raised, padding: tokens.spacing[5], width: '100%', maxWidth: 640 }}>
      <CornerMarkers />
      <TrendChart
        data={TREND_DATA}
        title="Throughput vs plan"
        yLabel="Requests / sec"
        height={220}
        series={[
          { key: 'planned', label: 'Planned', role: 'baseline' },
          { key: 'actual', label: 'Actual', role: 'live' },
          { key: 'reserve', label: 'Reserve', role: 'context' },
        ]}
      />
    </div>
  )
}
