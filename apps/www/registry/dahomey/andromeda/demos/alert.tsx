'use client'

/**
 * Alert, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Info as InfoIcon } from 'lucide-react'
import { Activity } from 'lucide-react'
import { TriangleAlert } from 'lucide-react'
import { tokens } from '../tokens'
import { Alert, AlertContent, AlertDescription, AlertIcon, AlertTitle } from '../components/Alert'

export default function AlertDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[3], width: '100%', maxWidth: 640 }}>
      <Alert variant="default">
        <AlertIcon><InfoIcon size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>System nominal</AlertTitle>
          <AlertDescription>All systems reporting in.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert variant="accent">
        <AlertIcon><Activity size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>New activity</AlertTitle>
          <AlertDescription>Burst received from VHCL-04.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert variant="warning">
        <AlertIcon><TriangleAlert size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>Caution</AlertTitle>
          <AlertDescription>Heat shield within 12% of operational limit.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert variant="fault">
        <AlertIcon><TriangleAlert size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>Connection lost</AlertTitle>
          <AlertDescription>Reconnecting. ETA 8 seconds.</AlertDescription>
        </AlertContent>
      </Alert>
    </div>
  )
}
