'use client'

/**
 * Radio, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { Radio, RadioGroup } from '../components/Radio'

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

export default function RadioDemo() {
  const [value, setValue] = useState('default')
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Group">
        <RadioGroup
          value={value}
          onValueChange={setValue}
          style={{ flexDirection: 'row', gap: tokens.spacing[4] }}
        >
          <Radio value="default" label="Default" />
          <Radio value="alternate" label="Alternate" />
          <Radio value="ground" label="Ground" />
          <Radio value="disabled" label="Restricted" disabled />
        </RadioGroup>
      </Row>
      <Row label="Standalone">
        <Radio label="Standalone" defaultChecked />
        <Radio label="Off" />
      </Row>
    </div>
  )
}
