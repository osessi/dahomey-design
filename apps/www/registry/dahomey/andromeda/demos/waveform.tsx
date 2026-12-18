'use client'

/**
 * Waveform, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Waveform } from '../components/Waveform'

export default function WaveformDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Waveform />
      <Waveform height={80} showBars={false} />
    </div>
  )
}
