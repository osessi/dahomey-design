'use client';

/**
 * Modal, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import type { ModalBodyProps } from './Modal.types';

const ModalBody = forwardRef<HTMLDivElement, ModalBodyProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="modal-body"
    className={cn('p-ws-11 ws-scrollbar grow overflow-y-auto', className)}
    {...props}
  />
));

ModalBody.displayName = 'Modal.Body';

export { ModalBody };
