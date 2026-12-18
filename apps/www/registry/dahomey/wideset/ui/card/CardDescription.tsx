'use client';

/**
 * Card, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { CardDescriptionProps } from './Card.types';

const CardDescription = ({ className, ...props }: CardDescriptionProps) => (
  <p
    data-slot="card-description"
    className={cn('text-ws-static-subtle typography-body-md mt-ws-2 mb-ws-2', className)}
    {...props}
  />
);

CardDescription.displayName = 'Card.Description';

export { CardDescription };
