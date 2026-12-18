'use client'

/**
 * Badge, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { Badge } from '../components/Badge'

function Row({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        marginBottom: tokens.spacing[5],
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {label ? (
        <div
          style={{
            marginBottom: tokens.spacing[3],
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xs,
            color: themeColor.text.faint,
            textTransform: 'uppercase',
            letterSpacing: tokens.typography.tracking.widest,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: tokens.spacing[3],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    </div>
  )
}

// ─── Per-slug demos ──────────────────────────────────────────────────────────

export default function BadgeDemo() {
  return (
    <Row>
      <Badge variant="default">Default</Badge>
      <Badge variant="accent">Live</Badge>
      <Badge variant="warning">Caution</Badge>
      <Badge variant="fault">Fault</Badge>
      <Badge variant="subtle">Subtle</Badge>
      <Badge variant="outline">Outline</Badge>
    </Row>
  )
}
