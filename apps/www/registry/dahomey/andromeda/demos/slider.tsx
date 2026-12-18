'use client'

/**
 * Slider, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { tokens } from '../tokens'
import { Slider } from '../components/Slider'

export default function SliderDemo() {
  const [a, setA] = useState(64)
  const [b, setB] = useState(38)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 520 }}>
      <Slider label="Throttle" unit="%" value={a} onValueChange={setA} />
      <Slider label="Thrust Vector" unit="°" min={-30} max={30} value={b} onValueChange={setB} />
      <Slider label="Locked" value={50} disabled />
    </div>
  )
}
