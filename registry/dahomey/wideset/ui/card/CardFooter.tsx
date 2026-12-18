'use client';

/**
 * Card, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import { useCardContext } from './Card.context';
import type { CardFooterProps } from './Card.types';
import { cardFooterVariants } from './Card.variants';

const CardFooter = ({ className, ...props }: CardFooterProps) => {
  const { variant, divider } = useCardContext();

  return (
    <div
      data-slot="card-footer"
      className={cn(cardFooterVariants({ variant, divider }), className)}
      {...props}
    />
  );
};

CardFooter.displayName = 'Card.Footer';

export { CardFooter };
