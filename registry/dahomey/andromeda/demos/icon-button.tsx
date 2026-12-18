'use client'

/**
 * IconButton, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { RotateCw } from 'lucide-react'
import { Bell } from 'lucide-react'
import { Settings as Gear } from 'lucide-react'
import { Trash2 as Trash } from 'lucide-react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { IconButton } from '../components/IconButton'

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

export default function IconButtonDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Variants">
        <IconButton variant="default" aria-label="Notifications" icon={Bell} />
        <IconButton variant="outline" aria-label="Settings" icon={Gear} />
        <IconButton variant="ghost" aria-label="Refresh" icon={RotateCw} />
        <IconButton variant="destructive" aria-label="Delete" icon={Trash} />
      </Row>
      <Row label="Sizes">
        <IconButton size="sm" aria-label="Settings" icon={Gear} />
        <IconButton size="md" aria-label="Settings" icon={Gear} />
        <IconButton size="lg" aria-label="Settings" icon={Gear} />
      </Row>
      <Row label="Disabled">
        <IconButton aria-label="Settings" icon={Gear} disabled />
        <IconButton variant="default" aria-label="Notifications" icon={Bell} disabled />
      </Row>
    </div>
  )
}
