'use client'

/**
 * PanelMenu, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { RotateCw } from 'lucide-react'
import { Clock as ClockIcon } from 'lucide-react'
import { Copy as CopyIcon } from 'lucide-react'
import { Database } from 'lucide-react'
import { Share as ShareIcon } from 'lucide-react'
import { EyeOff } from 'lucide-react'
import { Pen } from 'lucide-react'
import { SlidersVertical } from 'lucide-react'
import { Star } from 'lucide-react'
import { Trash2 as Trash } from 'lucide-react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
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

export default function PanelMenuDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[6], alignItems: 'flex-start', flexWrap: 'wrap', minHeight: 280 }}>
      <div style={{ width: 200 }}>
        <Row label="Default · panel actions">
          <PanelMenu
            align="left"
            staticOpen
            items={[
              { label: 'Refresh',   icon: RotateCw, onSelect: () => {} },
              { label: 'Configure', icon: SlidersVertical,        onSelect: () => {} },
              { label: 'Export',    icon: ShareIcon,         onSelect: () => {} },
              { type: 'separator' },
              { label: 'Hide',      icon: EyeOff,       onSelect: () => {} },
            ]}
          />
        </Row>
      </div>
      <div style={{ width: 200 }}>
        <Row label="With submenu">
          <PanelMenu
            align="left"
            staticOpen
            items={[
              { label: 'Edit', icon: Pen, onSelect: () => {} },
              { label: 'Copy', icon: CopyIcon,   onSelect: () => {} },
              {
                label: 'Move to',
                icon: Database,
                submenu: [
                  { label: 'Starred', icon: Star,     onSelect: () => {} },
                  { label: 'Archive', icon: Database, onSelect: () => {} },
                  { label: 'Snoozed', icon: ClockIcon,    onSelect: () => {} },
                ],
              },
              { type: 'separator' },
              { label: 'Delete', icon: Trash, destructive: true, onSelect: () => {} },
            ]}
          />
        </Row>
      </div>
    </div>
  )
}
