'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { IconButton } from '../../ui/button/IconButton';
import { type IconButtonProps } from '../../ui/button/IconButton.types';
import { Tooltip } from '../../ui/tooltip/Tooltip';
import { forwardRef } from 'react';

type IconActionProps = Omit<IconButtonProps, 'aria-label'> & {
  /** The action's name: the button's accessible name and the text of its tooltip. */
  label: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
};

/**
 * An icon-only action with its name in a tooltip, so no icon in a bar or under an answer has to
 * be guessed: a ghost `IconButton` at the bar's 32px unless told otherwise. It forwards its ref
 * and props, so it can also be the trigger of a menu.
 */
export const IconAction = forwardRef<HTMLButtonElement, IconActionProps>(
  ({ label, side = 'top', ...props }, ref) => (
    <Tooltip size="sm">
      <Tooltip.Trigger {...{ asChild: true }}>
        <IconButton
          ref={ref}
          variant="secondary"
          preset="ghost"
          size="sm"
          aria-label={label}
          {...props}
        />
      </Tooltip.Trigger>
      <Tooltip.Content className="ws-block-utility" side={side}>
        <Tooltip.Label>{label}</Tooltip.Label>
      </Tooltip.Content>
    </Tooltip>
  ),
);

IconAction.displayName = 'IconAction';
