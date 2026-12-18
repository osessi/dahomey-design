'use client'

/**
 * SegmentedControl, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { ChartColumn as ChartBar } from 'lucide-react'
import { ChartLine } from 'lucide-react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { SegmentedControl } from '../components/SegmentedControl'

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

export default function SegmentedControlDemo() {
  const [chartType, setChartType] = useState('line')
  const [period, setPeriod] = useState('1w')
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Icons · sm">
        <SegmentedControl
          size="sm"
          value={chartType}
          onChange={setChartType}
          options={[
            { value: 'line', icon: ChartLine, ariaLabel: 'Line chart' },
            { value: 'bars', icon: ChartBar,  ariaLabel: 'Bar chart' },
          ]}
        />
      </Row>
      <Row label="Icons · lg">
        <SegmentedControl
          size="lg"
          value={chartType}
          onChange={setChartType}
          options={[
            { value: 'line', icon: ChartLine, ariaLabel: 'Line chart' },
            { value: 'bars', icon: ChartBar,  ariaLabel: 'Bar chart' },
          ]}
        />
      </Row>
      <Row label="Labels">
        <SegmentedControl
          size="md"
          value={period}
          onChange={setPeriod}
          options={[
            { value: '1d',  label: '1D' },
            { value: '1w',  label: '1W' },
            { value: '1m',  label: '1M' },
            { value: 'all', label: 'ALL' },
          ]}
        />
      </Row>
    </div>
  )
}
