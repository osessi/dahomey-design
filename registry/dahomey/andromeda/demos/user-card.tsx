'use client'

/**
 * UserCard, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from 'react'
import { Settings as Gear } from 'lucide-react'
import { Keyboard as KeyboardIcon } from 'lucide-react'
import { LogOut } from 'lucide-react'
import { CircleUser } from 'lucide-react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { UserCard } from '../components/UserCard'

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

const USER_MENU_ITEMS = [
  { id: 'profile',     label: 'Profile',             icon: CircleUser },
  { id: 'preferences', label: 'Preferences',         icon: Gear },
  { id: 'shortcuts',   label: 'Keyboard Shortcuts',  icon: KeyboardIcon },
  { id: 'sep1',        type: 'separator' as const },
  { id: 'signout',     label: 'Sign Out',            icon: LogOut },
]

const USER_CARD_SRC =
  '/demo-media/avatars/bot-capsule.webp'

export default function UserCardDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[8], alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
      <div style={{ width: 224 }}>
        <Row label="Open up">
          <div style={{ width: '100%', background: themeColor.surface.raised }}>
            <UserCard
              name="Aïcha Bello"
              role="Flight Director"
              src={USER_CARD_SRC}
              status="online"
              items={USER_MENU_ITEMS}
              placement="top"
              align="stretch"
            />
          </div>
        </Row>
      </div>
      <div style={{ width: 224 }}>
        <Row label="Open down">
          <div style={{ width: '100%', background: themeColor.surface.raised }}>
            <UserCard
              name="Aïcha Bello"
              role="Flight Director"
              src={USER_CARD_SRC}
              status="online"
              items={USER_MENU_ITEMS}
              placement="bottom"
              align="stretch"
            />
          </div>
        </Row>
      </div>
    </div>
  )
}
