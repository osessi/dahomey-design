'use client'

/**
 * PanelHeader, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { RotateCw } from 'lucide-react'
import { Share as ShareIcon } from 'lucide-react'
import { EyeOff } from 'lucide-react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { CornerMarkers } from '../components/CornerMarkers'
import { PanelHeader } from '../components/PanelHeader'
import { PanelMenu } from '../components/PanelMenu'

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

export default function PanelHeaderDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 640 }}>
      <Row label="Title only">
        <div style={{ width: '100%', position: 'relative', background: themeColor.surface.raised }}>
          <CornerMarkers />
          <PanelHeader title="Capacity" />
        </div>
      </Row>
      <Row label="Title + actions (PanelMenu)">
        <div style={{ width: '100%', position: 'relative', background: themeColor.surface.raised }}>
          <CornerMarkers />
          <PanelHeader
            title="Requests"
            actions={
              <PanelMenu
                ariaLabel="Requests options"
                items={[
                  { label: 'Refresh', icon: RotateCw, onSelect: () => {} },
                  { label: 'Export',  icon: ShareIcon,         onSelect: () => {} },
                  { type: 'separator' },
                  { label: 'Hide',    icon: EyeOff,       onSelect: () => {} },
                ]}
              />
            }
          />
        </div>
      </Row>
    </div>
  )
}
