'use client'

/**
 * MetricChart, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MetricChart } from '../components/MetricChart'

export default function MetricChartDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <MetricChart label="/// Station" title="Orbital Altitude" unit="km" />
    </div>
  )
}
