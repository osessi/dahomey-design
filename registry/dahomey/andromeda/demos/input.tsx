'use client'

/**
 * Input, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Mail } from 'lucide-react'
import { Search } from 'lucide-react'
import { tokens } from '../tokens'
import { Input } from '../components/Input'

export default function InputDemo() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: tokens.spacing[5],
        width: '100%',
        maxWidth: 720,
      }}
    >
      <Input label="Callsign" placeholder="ENTER CALLSIGN" />
      <Input label="Search" icon={Search} placeholder="QUERY DATABASE" />
      <Input label="Email" icon={Mail} placeholder="OPERATOR@DOMAIN.COM" />
      <Input label="Validation" defaultValue="INVALID" error="Field cannot be empty" />
    </div>
  )
}
