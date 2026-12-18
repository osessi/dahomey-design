'use client';

/**
 * RadioButton, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import * as React from 'react';
import { cn } from '../../lib/utils';

import type { RadioButtonGroupProps } from './RadioButton.types';

const RadioButtonGroup = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  RadioButtonGroupProps
>(({ orientation = 'vertical', className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    aria-orientation={orientation}
    data-orientation={orientation}
    className={cn(
      'flex',
      orientation === 'vertical' ? 'gap-ws-7 flex-col' : 'gap-ws-11',
      className,
    )}
    data-slot="radio-button-group"
    {...props}
  />
));

RadioButtonGroup.displayName = 'RadioButton.Group';

export { RadioButtonGroup };
