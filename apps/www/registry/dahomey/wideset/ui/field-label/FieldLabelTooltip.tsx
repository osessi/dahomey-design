'use client';

/**
 * FieldLabel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InfoIcon } from "../../lib/icons";
import * as React from 'react';
import { cn } from '../../lib/utils';

import { Tooltip } from '../tooltip/Tooltip';
import type { FieldLabelTooltipProps } from './FieldLabel.types';

export const FieldLabelTooltip = React.forwardRef<HTMLButtonElement, FieldLabelTooltipProps>(
  ({ children, className, 'aria-label': ariaLabel = 'More information', ...props }, ref) => (
    <Tooltip>
      <Tooltip.Trigger {...{ asChild: true }}>
        <button
          ref={ref}
          type="button"
          data-slot="field-label-tooltip"
          aria-label={ariaLabel}
          className={cn(
            'text-ws-static-subtle focus-visible:wds-focus-visible h-ws-11 inline-flex shrink-0 items-center justify-center rounded-full',
            className,
          )}
          {...props}
        >
          <InfoIcon aria-hidden="true" focusable="false" className="h-ws-9 w-ws-9" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content>{children}</Tooltip.Content>
    </Tooltip>
  ),
);

FieldLabelTooltip.displayName = 'FieldLabel.Tooltip';
