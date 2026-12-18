/**
 * mission-control, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// ============================================================
// MISSION CONTROL: Sidebar
//
// Responsive (desktop-first — see rules.md → Responsive): the
// desktop <aside> is the canonical form; the shell hides it
// (`display:none`) below `mq.md` and serves the SAME nav content
// through the shared Drawer instead. To keep both paths in sync the
// console nav (section label + NavItem list) is factored into the
// exported `SidebarNav`, which the desktop aside and the mobile
// Drawer both render — one source of truth for the nav rows.
// ============================================================

import { motion, LayoutGroup } from "motion/react";
import { CircleUser } from "lucide-react";
import { Settings as Gear } from "lucide-react";
import { Keyboard as KeyboardIcon } from "lucide-react";
import { LogOut } from "lucide-react";
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import type { useCascadeProps } from '../../components/lib/motion';
import { CornerMarkers } from '../../components/CornerMarkers';
import { NavItem } from '../../components/NavItem';
import { UserCard } from '../../components/UserCard';
import type { UserMenuItem } from '../../components/UserMenu';
import { AndromedaIcon } from '../../AndromedaIcon';
import { navItems } from './data';

function InsetDivider({ side = 'bottom' }: { side?: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        left: tokens.spacing[3],
        right: tokens.spacing[3],
        [side]: 0,
        height: '1px',
        background: themeColor.border.subtle,
        pointerEvents: 'none',
      }}
    />
  );
}

type SidebarNavProps = {
  activeNav: string;
  onNavChange: (id: string) => void;
  layoutGroupId?: string;
};

const userMenuItems: UserMenuItem[] = [
  { id: 'profile',     label: 'Profile',             icon: CircleUser },
  { id: 'preferences', label: 'Preferences',         icon: Gear },
  { id: 'shortcuts',   label: 'Keyboard Shortcuts',  icon: KeyboardIcon },
  { id: 'sep1',        type: 'separator' },
  { id: 'signout',     label: 'Sign Out',            icon: LogOut },
];

// Console nav — section label + NavItem list. Shared verbatim by the desktop
// sidebar and the mobile Drawer so the two never drift. LayoutGroup scopes
// NavItem's `layoutId` so the active dot slides between siblings; the desktop
// aside and the drawer get distinct group ids so a mounted-but-hidden copy
// can't fight the visible one for the shared layout animation.
export function SidebarNav({ activeNav, onNavChange, layoutGroupId = 'mission-control-sidebar' }: SidebarNavProps) {
  return (
    <>
      {/* Section label */}
      <div style={{
        padding: `${tokens.spacing[3]} ${tokens.spacing[3]} ${tokens.spacing[2]}`,
        fontFamily: tokens.typography.fontMono,
        fontSize: tokens.typography.size.xs,
        color: themeColor.text.faint,
        textTransform: 'uppercase',
        letterSpacing: tokens.typography.tracking.widest,
      }}>
        {'/// Console'}
      </div>

      <nav style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
      }}>
        <LayoutGroup id={layoutGroupId}>
          {navItems.map(item => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={activeNav === item.id}
              onClick={() => onNavChange(item.id)}
            />
          ))}
        </LayoutGroup>
      </nav>
    </>
  );
}

export function Sidebar({ activeNav, onNavChange, motionProps, className }: Omit<SidebarNavProps, 'layoutGroupId'> & {
  motionProps?: ReturnType<typeof useCascadeProps>;
  className?: string;
}) {
  return (
    <motion.aside
      {...(motionProps ?? {})}
      className={className}
      style={{
        position: 'relative',
        width: tokens.layout.sidebarWidth,
        flexShrink: 0,
        background: themeColor.surface.raised,
        display: 'flex',
        flexDirection: 'column',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
      }}
    >
      <CornerMarkers />

      {/* Logo block */}
      <div style={{
        position: 'relative',
        padding: `${tokens.spacing[6]} ${tokens.spacing[3]} ${tokens.spacing[3]}`,
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacing[3],
      }}>
        <InsetDivider />
        <AndromedaIcon size={28} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
          <span style={{
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xs,
            color: themeColor.text.primary,
            textTransform: 'uppercase',
            letterSpacing: tokens.typography.tracking.widest,
            fontWeight: tokens.typography.weight.semibold,
          }}>
            Console
          </span>
          <span style={{
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xs,
            color: themeColor.text.muted,
            textTransform: 'uppercase',
            letterSpacing: tokens.typography.tracking.widest,
          }}>
            Mission Control
          </span>
        </div>
      </div>

      {/* Console nav — shared with the mobile Drawer via SidebarNav. */}
      <SidebarNav activeNav={activeNav} onNavChange={onNavChange} />

      {/* User card — opens upward and stretches to the sidebar width so
          the panel sits flush. The inset divider above the card lives
          inside this wrapper so it scopes to the row. */}
      <div style={{ position: 'relative' }}>
        <InsetDivider side="top" />
        <UserCard
          name="Aïcha Bello"
          role="Flight Director"
          src="/demo-media/avatars/bot-capsule.webp"
          status="online"
          items={userMenuItems}
          placement="top"
          align="stretch"
        />
      </div>
    </motion.aside>
  );
}
