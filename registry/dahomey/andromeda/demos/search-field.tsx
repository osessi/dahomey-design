'use client'

/**
 * SearchField, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Search } from 'lucide-react'
import { tokens } from '../tokens'
import { SearchField } from '../components/SearchField'

export default function SearchFieldDemo() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacing[5],
        width: '100%',
        maxWidth: 520,
      }}
    >
      <SearchField placeholder="Search anything" />
      <SearchField placeholder="Search tracks, channels, waveforms" shortcut="⌘ F" />
      <SearchField placeholder="No shortcut" shortcut={null} />
      <SearchField defaultValue="orbital launch" />
    </div>
  )
}
