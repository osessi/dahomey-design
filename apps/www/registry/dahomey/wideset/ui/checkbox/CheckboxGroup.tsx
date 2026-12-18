'use client';

/**
 * Checkbox, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { CheckboxGroupProps } from './Checkbox.types';

const CheckboxGroup = React.forwardRef<HTMLDivElement, CheckboxGroupProps>(
  ({ orientation = 'vertical', className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex',
        orientation === 'vertical' ? 'gap-ws-7 flex-col' : 'gap-ws-11',
        className,
      )}
      role="group"
      data-slot="checkbox-group"
      {...props}
    >
      {children}
    </div>
  ),
);

CheckboxGroup.displayName = 'Checkbox.Group';

export { CheckboxGroup };
