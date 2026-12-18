'use client'

/**
 * EmptyState, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MailOpen } from 'lucide-react'
import { Button } from '../components/Button'
import { EmptyState, EmptyStateAction, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from '../components/EmptyState'

export default function EmptyStateDemo() {
  return (
    <EmptyState>
      <EmptyStateIcon><MailOpen size="1em" /></EmptyStateIcon>
      <EmptyStateTitle>No activity</EmptyStateTitle>
      <EmptyStateDescription>
        Awaiting signal from the deep-space array. The next pass is in
        approximately 14 minutes.
      </EmptyStateDescription>
      <EmptyStateAction>
        <Button variant="outline" size="sm">Refresh</Button>
        <Button size="sm">Open log</Button>
      </EmptyStateAction>
    </EmptyState>
  )
}
