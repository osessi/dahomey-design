'use client'

/**
 * Tooltip, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { RotateCw } from 'lucide-react'
import { Bell } from 'lucide-react'
import { Settings as Gear } from 'lucide-react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { IconButton } from '../components/IconButton'
import { Tooltip } from '../components/Tooltip'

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

export default function TooltipDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[8] }}>
      <Row label="Position · top (default)">
        <Tooltip label="Refresh">
          <IconButton aria-label="Refresh" icon={RotateCw} />
        </Tooltip>
        <Tooltip label="Settings">
          <IconButton aria-label="Settings" icon={Gear} />
        </Tooltip>
        <Tooltip label="Notifications">
          <IconButton aria-label="Notifications" icon={Bell} />
        </Tooltip>
      </Row>
      <Row label="Position · bottom">
        <Tooltip label="Refresh" position="bottom">
          <IconButton aria-label="Refresh" icon={RotateCw} />
        </Tooltip>
        <Tooltip label="Settings" position="bottom">
          <IconButton aria-label="Settings" icon={Gear} />
        </Tooltip>
      </Row>
    </div>
  )
}
