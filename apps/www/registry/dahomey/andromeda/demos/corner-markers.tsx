'use client'

/**
 * CornerMarkers, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { CornerMarkers } from '../components/CornerMarkers'

export default function CornerMarkersDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[5], flexWrap: 'wrap' }}>
      {[
        { label: 'Default', props: {} },
        { label: 'Larger', props: { size: 18 } },
        { label: 'Inset 6px', props: { offset: 6 } },
        { label: 'Accent', props: { color: themeColor.accent[300] } },
      ].map(({ label, props }) => (
        <div
          key={label}
          style={{
            position: 'relative',
            width: 180,
            height: 100,
            background: themeColor.surface.raised,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CornerMarkers {...props} />
          <span
            style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.xs,
              color: themeColor.text.muted,
              textTransform: 'uppercase',
              letterSpacing: tokens.typography.tracking.widest,
            }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
