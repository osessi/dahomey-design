'use client'

/**
 * HeatGrid, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tokens } from '../tokens'
import { HeatGrid } from '../components/HeatGrid'

export default function HeatGridDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[6] }}>
      <HeatGrid value={60} label="Window risk" />
      <div style={{ display: 'flex', gap: tokens.spacing[8], flexWrap: 'wrap' }}>
        <HeatGrid value={25} cellSize={16} gap={2} label="Low" />
        <HeatGrid value={85} cellSize={16} gap={2} label="High" />
      </div>
    </div>
  )
}
