'use client'

/**
 * ProgressBar, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tokens } from '../tokens'
import { ProgressBar } from '../components/ProgressBar'

export default function ProgressBarDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 520 }}>
      <ProgressBar label="Storage Used" value={72} variant="default" />
      <ProgressBar label="Bandwidth" value={48} variant="warning" />
      <ProgressBar label="Memory Critical" value={91} variant="fault" />
    </div>
  )
}

// Organic demo telemetry — deterministic (no Math.random) so SSR/client agree.
