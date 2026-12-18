/**
 * Andromeda Legacy, AndromedaIcon.tsx, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { SVGProps } from 'react';
import { Orbit } from 'lucide-react';

type AndromedaIconProps = {
  size?: number;
  mono?: boolean;
} & SVGProps<SVGSVGElement>;

export function AndromedaIcon({ size = 24, mono = false, style = undefined }: AndromedaIconProps) {
  return <Orbit size={size} strokeWidth={1.5} aria-hidden="true" style={{ display: 'block', color: mono ? 'currentColor' : 'var(--primary)', ...style }} />;
}
