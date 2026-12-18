'use client';

/**
 * StatusBadge, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import { useStatusBadgeContext } from './StatusBadge.context';
import type { StatusBadgeIconProps } from './StatusBadge.types';
import { statusBadgeIconVariants } from './StatusBadge.variants';

const StatusBadgeIcon = ({ icon: Icon, className, ...props }: StatusBadgeIconProps) => {
  const { size } = useStatusBadgeContext();

  return (
    <Icon
      data-slot="status-badge-icon"
      {...props}
      aria-hidden="true"
      focusable="false"
      className={cn(statusBadgeIconVariants({ size }), className)}
    />
  );
};

StatusBadgeIcon.displayName = 'StatusBadge.Icon';

export { StatusBadgeIcon };
