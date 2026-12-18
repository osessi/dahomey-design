'use client';

/**
 * Card, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { CardActionProps } from './Card.types';

const CardAction = ({ className, children, ...props }: CardActionProps) => (
  <div data-slot="card-action" className={cn('flex', className)} {...props}>
    {children}
  </div>
);

CardAction.displayName = 'Card.Action';

export { CardAction };
