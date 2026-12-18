'use client';

/**
 * Popup, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { usePopupLabelId } from './Popup.context';
import type { PopupTitleProps } from './Popup.types';

const PopupTitle = React.forwardRef<HTMLHeadingElement, PopupTitleProps>(
  ({ className, children, id: idProp, ...props }, ref) => {
    const id = usePopupLabelId('title', idProp);
    return (
      <h2
        ref={ref}
        id={id}
        data-slot="popup-title"
        className={cn('text-ws-static-strong typography-subtitle-sm', className)}
        {...props}
      >
        {children}
      </h2>
    );
  },
);
PopupTitle.displayName = 'Popup.Title';

export { PopupTitle };
