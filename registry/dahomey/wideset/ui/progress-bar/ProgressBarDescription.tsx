'use client';

/**
 * ProgressBar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { hasContent } from '../../lib/helpers';

import { HelperText } from '../helper-text/HelperText';
import { useProgressBarContext } from './ProgressBar.context';
import type { ProgressBarDescriptionProps } from './ProgressBar.types';

const ProgressBarDescription = React.forwardRef<HTMLSpanElement, ProgressBarDescriptionProps>(
  ({ id, children, ...props }, ref) => {
    const { status, registerDescription } = useProgressBarContext();
    const generatedId = React.useId();
    const descriptionId = id ?? generatedId;
    const showIcon = status === 'success' || status === 'error';
    const hasText = hasContent(children);

    React.useLayoutEffect(
      () => (hasText ? registerDescription(descriptionId) : undefined),
      [hasText, descriptionId, registerDescription],
    );

    return (
      <HelperText
        // Remount per status so an error is announced as a fresh alert.
        key={status}
        ref={ref}
        data-slot="progress-bar-description"
        {...props}
        state={status}
        showIcon={showIcon}
        id={descriptionId}
      >
        {children}
      </HelperText>
    );
  },
);
ProgressBarDescription.displayName = 'ProgressBar.Description';

export { ProgressBarDescription };
