'use client';

/**
 * Modal, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as ModalPrimitive from '@radix-ui/react-dialog';
import { XIcon } from "../../lib/icons";
import { type ComponentRef, forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { IconButton } from '../button/IconButton';
import { useModal } from './Modal.context';
import type { ModalCloseProps } from './Modal.types';

// One name, two jobs: `asChild` keeps the plain Radix pass-through used by
// footer actions, while the bare form renders the styled X from Figma. The
// styled branch sets no position, so it also drops into a header action row.
const ModalClose = forwardRef<ComponentRef<typeof ModalPrimitive.Close>, ModalCloseProps>(
  ({ asChild, className, children, ...props }, ref) => {
    const { motion } = useModal();

    return asChild ? (
      <ModalPrimitive.Close
        ref={ref}
        {...{ asChild: true }}
        data-slot="modal-close"
        className={className}
        {...props}
      >
        {children}
      </ModalPrimitive.Close>
    ) : (
      <ModalPrimitive.Close ref={ref} {...{ asChild: true }}>
        <IconButton
          icon={XIcon}
          preset="border"
          variant="secondary"
          size="sm"
          type="button"
          aria-label="Close modal"
          className={cn('size-ws-forms-sm shrink-0 p-0', className)}
          defaultMotion={motion}
          data-slot="modal-close"
          {...props}
        />
      </ModalPrimitive.Close>
    );
  },
);
ModalClose.displayName = 'Modal.Close';

export { ModalClose };
