'use client';

/**
 * ProgressBar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { hasContent } from '../../lib/helpers';

import { FieldLabel } from '../field-label/FieldLabel';
import { useProgressBarContext } from './ProgressBar.context';
import type { ProgressBarLabelProps } from './ProgressBar.types';

const ProgressBarLabel = React.forwardRef<HTMLLabelElement, ProgressBarLabelProps>(
  ({ id, children, ...props }, ref) => {
    const { registerLabel } = useProgressBarContext();
    const generatedId = React.useId();
    const labelId = id ?? generatedId;
    const isNamed = hasContent(children);

    React.useLayoutEffect(
      () => (isNamed ? registerLabel(labelId) : undefined),
      [isNamed, labelId, registerLabel],
    );

    return (
      <FieldLabel ref={ref} data-slot="progress-bar-label" {...props} id={labelId}>
        {children}
      </FieldLabel>
    );
  },
);
ProgressBarLabel.displayName = 'ProgressBar.Label';

export { ProgressBarLabel };
