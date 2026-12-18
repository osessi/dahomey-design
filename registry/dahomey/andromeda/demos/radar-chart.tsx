'use client'

/**
 * RadarChart, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tokens } from '../tokens'
import { RadarChart } from '../components/RadarChart'

export default function RadarChartDemo() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: tokens.spacing[5], width: '100%' }}>
      <RadarChart label="/// Systems" title="Ship Diagnostics" />
      {/* The series carries no explicit color: an unnamed series already draws
          the accent, and leaving it out lets RadarChart resolve the themed
          value rather than baking a dark literal into an SVG attribute. */}
      <RadarChart
        label="/// Performance"
        title="System Performance"
        description="Current system readiness"
        data={[
          { axis: 'CPU', score: 94 },
          { axis: 'MEMORY', score: 81 },
          { axis: 'STORAGE', score: 76 },
          { axis: 'NETWORK', score: 88 },
          { axis: 'SECURITY', score: 65 },
          { axis: 'API', score: 90 },
        ]}
        series={[{ key: 'score', label: 'Readiness' }]}
      />
    </div>
  )
}
