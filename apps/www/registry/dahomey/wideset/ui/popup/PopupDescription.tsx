'use client';

/**
 * Popup, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { usePopupLabelId } from './Popup.context';
import type { PopupDescriptionProps } from './Popup.types';

const PopupDescription = React.forwardRef<HTMLParagraphElement, PopupDescriptionProps>(
  ({ className, id: idProp, ...props }, ref) => {
    const id = usePopupLabelId('description', idProp);
    return (
      <p
        ref={ref}
        id={id}
        data-slot="popup-description"
        className={cn('text-ws-static-subtle typography-body-md', className)}
        {...props}
      />
    );
  },
);
PopupDescription.displayName = 'Popup.Description';

export { PopupDescription };
