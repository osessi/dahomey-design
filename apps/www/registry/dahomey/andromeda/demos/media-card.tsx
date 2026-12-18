'use client'

/**
 * MediaCard, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MediaCard } from '../components/MediaCard'

export default function MediaCardDemo() {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: 720,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
      }}
    >
      <MediaCard code="MIX-01" title="Your Mix" meta="Updates daily" action="play" />
      <MediaCard
        code="CH-04"
        title="Deep Focus"
        meta="Ambient · 2h"
        action="cta"
        ctaLabel="Open"
        image="/demo-media/photos/kente-motifs.webp"
      />
    </div>
  )
}
