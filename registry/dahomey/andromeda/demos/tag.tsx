'use client'

/**
 * Tag, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { Tag } from '../components/Tag'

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

export default function TagDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Variants">
        <Tag variant="default">Default</Tag>
        <Tag variant="accent">Accent</Tag>
        <Tag variant="warning">Warning</Tag>
        <Tag variant="fault">Fault</Tag>
      </Row>
      <Row label="Dismissible">
        <Tag variant="default" onClose={() => {}}>Removable</Tag>
        <Tag variant="accent" onClose={() => {}}>Active filter</Tag>
      </Row>
    </div>
  )
}
