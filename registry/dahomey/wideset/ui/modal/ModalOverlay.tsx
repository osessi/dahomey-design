'use client';

/**
 * Modal, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as ModalPrimitive from '@radix-ui/react-dialog';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import type { ModalOverlayProps } from './Modal.types';
import { modalOverlayClassName, modalOverlayMotionVariants } from './Modal.variants';

const ModalOverlay = ({ className, defaultMotion, ...props }: ModalOverlayProps) => {
  const motion = useDefaultMotion(defaultMotion);

  return (
    <ModalPrimitive.Overlay
      data-slot="modal-overlay"
      className={cn(
        modalOverlayClassName,
        modalOverlayMotionVariants({ enabled: motion }),
        className,
      )}
      {...props}
    />
  );
};
ModalOverlay.displayName = 'Modal.Overlay';

export { ModalOverlay };
