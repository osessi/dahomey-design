'use client';

/**
 * Popup, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';

import type { PopupTriggerProps } from './Popup.types';

const PopupTrigger = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Trigger>,
  PopupTriggerProps
>((props, ref) => <PopoverPrimitive.Trigger ref={ref} data-slot="popup-trigger" {...props} />);
PopupTrigger.displayName = 'Popup.Trigger';

export { PopupTrigger };
