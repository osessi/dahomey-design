'use client'

/**
 * NavItem, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Compass } from 'lucide-react'
import { Database } from 'lucide-react'
import { Settings as Gear } from 'lucide-react'
import { Activity } from 'lucide-react'
import { Users } from 'lucide-react'
import { themeColor } from '../components/lib/utils'
import { CornerMarkers } from '../components/CornerMarkers'
import { NavItem } from '../components/NavItem'

export default function NavItemDemo() {
  return (
    <div
      style={{
        width: 260,
        background: themeColor.surface.raised,
        position: 'relative',
      }}
    >
      <CornerMarkers />
      <NavItem icon={Compass} label="Overview" active />
      <NavItem icon={Activity} label="Activity" />
      <NavItem icon={Users} label="Members" />
      <NavItem icon={Database} label="Logs" />
      <NavItem icon={Gear} label="Settings" />
    </div>
  )
}
