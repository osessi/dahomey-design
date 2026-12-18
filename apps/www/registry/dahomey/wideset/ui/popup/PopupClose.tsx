'use client';

/**
 * Popup, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';

import type { PopupCloseProps } from './Popup.types';

const PopupClose = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Close>,
  PopupCloseProps
>((props, ref) => <PopoverPrimitive.Close ref={ref} data-slot="popup-close" {...props} />);
PopupClose.displayName = 'Popup.Close';

export { PopupClose };
