'use client';

/**
 * InlineAlert, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import { Button } from '../button/Button';
import type { InlineAlertActionProps } from './InlineAlert.types';

const InlineAlertAction = ({
  preset = 'border',
  variant = 'secondary',
  size = 'sm',
  children,
  className,
  ...props
}: InlineAlertActionProps) => (
  <Button
    data-slot="inline-alert-action"
    preset={preset}
    variant={variant}
    size={size}
    // Figma tints the action label with the alert's on-subtle status colour, which
    // the root already sets — inherit it over the Button's own secondary text token.
    className={cn('text-inherit', className)}
    {...props}
  >
    {children}
  </Button>
);

InlineAlertAction.displayName = 'InlineAlert.Action';

export { InlineAlertAction };
