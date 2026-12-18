'use client';

/**
 * Card, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import { useCardContext } from './Card.context';
import type { CardHeaderProps } from './Card.types';
import { CARD_HEADER_CLASS, cardHeaderVariants } from './Card.variants';

const CardHeader = ({ className, ...props }: CardHeaderProps) => {
  const { variant, divider } = useCardContext();

  return (
    <div
      data-slot="card-header"
      className={cn(CARD_HEADER_CLASS, cardHeaderVariants({ variant, divider }), className)}
      {...props}
    />
  );
};

CardHeader.displayName = 'Card.Header';

export { CardHeader };
