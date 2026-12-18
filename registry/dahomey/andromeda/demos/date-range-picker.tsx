'use client'

/**
 * DateRangePicker, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { DateRangePicker } from '../components/DateRangePicker'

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

export default function DateRangePickerDemo() {
  const [range, setRange] = useState({
    start: new Date(2026, 6, 20),
    end:   new Date(2026, 7, 20),
  })
  const [presetLabel, setPresetLabel] = useState<string | null>('Last month')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], minHeight: 360 }}>
      <Row label="Range">
        <DateRangePicker
          value={range}
          presetLabel={presetLabel ?? undefined}
          onChange={(next) => {
            setRange(next)
            setPresetLabel(null)
          }}
        />
      </Row>
      <Row label="No preset">
        <DateRangePicker
          value={{ start: new Date(2026, 7, 1), end: new Date(2026, 7, 14) }}
          onChange={() => {}}
        />
      </Row>
    </div>
  )
}
