'use client'

/**
 * Drawer, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { tokens } from '../tokens'
import { themeColor } from '../components/lib/utils'
import { Button } from '../components/Button'
import { Checkbox } from '../components/Checkbox'
import { Drawer, DrawerBody, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '../components/Drawer'
import { Input } from '../components/Input'
import { Slider } from '../components/Slider'
import { Textarea } from '../components/Textarea'
import { Toggle } from '../components/Toggle'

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

export default function DrawerDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Row label="Trigger">
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
      </Row>
      <Drawer open={open} onOpenChange={setOpen} side="right" size={420}>
        <DrawerHeader>
          <DrawerTitle>System Parameters</DrawerTitle>
          <DrawerDescription>Configure flight envelope</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5] }}>
            <Input label="Callsign" placeholder="ENTER CALLSIGN" />
            <Slider label="Throttle" unit="%" defaultValue={64} />
            <Toggle label="Autopilot" defaultChecked />
            <Checkbox label="Confirm pre-flight checklist" defaultChecked />
            <Textarea label="Notes" rows={3} placeholder="ADD A NOTE…" />
          </div>
        </DrawerBody>
        <DrawerFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={() => setOpen(false)}>Engage</Button>
        </DrawerFooter>
      </Drawer>
    </>
  )
}
