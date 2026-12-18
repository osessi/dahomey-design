'use client'

/**
 * Planet, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Planet } from '../components/Planet'

export default function PlanetDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 360, height: 300, position: 'relative', margin: '0 auto' }}>
      <Planet />
    </div>
  )
}
