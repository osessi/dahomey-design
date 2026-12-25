/**
 * Glass Badge, from Glassy UI (https://glassyui.com).
 * Copyright (c) 2026 Glassy UI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import './styles/liquid.css';

import clsx from 'clsx';
import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';

export type GlassBadgeTone = 'neutral' | 'blue' | 'green' | 'orange' | 'red' | 'purple';

export type GlassBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** Leading status dot in the tone colour. */
  dot?: boolean;
  tone?: GlassBadgeTone;
};

export const GlassBadge = forwardRef<HTMLSpanElement, GlassBadgeProps>(
  ({ children, className, dot = false, tone = 'neutral', ...props }, forwardedRef) => (
    <span ref={forwardedRef} data-tone={tone} className={clsx('lg-badge', className)} {...props}>
      {dot ? <span aria-hidden className="lg-badge-dot" /> : null}
      {children}
    </span>
  ),
);

GlassBadge.displayName = 'GlassBadge';
