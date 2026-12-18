/**
 * Modal, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type * as ModalPrimitive from '@radix-ui/react-dialog';
import type { ComponentPropsWithoutRef, HTMLAttributes, ReactElement } from 'react';

import type { MotionProps } from '../../lib/motion/Motion.types';

export type ModalProps = ModalPrimitive.DialogProps;

/** The content surface rendered within `Modal`. */
export type ModalContentProps = ComponentPropsWithoutRef<typeof ModalPrimitive.Content> &
  MotionProps & {
    /** Renders the close button in the top-right corner. Defaults to `true`. */
    showCloseButton?: boolean;
    /** Accessible label for that close button. Defaults to `'Close modal'`. */
    closeAriaLabel?: string;
    /** Prevents closing the modal by outside click and Escape key. */
    persistent?: boolean;
    /** Focuses into modal after opening. */
    autoFocusOnOpen?: boolean;
  };

/** A close icon button, or a single caller-provided control when using `asChild`. */
export type ModalCloseProps = Omit<
  ComponentPropsWithoutRef<typeof ModalPrimitive.Close>,
  'asChild' | 'children'
> &
  ({ asChild: true; children: ReactElement } | { asChild?: false; children?: never });

/** The header area for a title and supporting content. */
export type ModalHeaderProps = HTMLAttributes<HTMLDivElement>;

/** The main content area. */
export type ModalBodyProps = HTMLAttributes<HTMLDivElement>;

/** The action area beneath the main content. */
export type ModalFooterProps = HTMLAttributes<HTMLDivElement> & {
  /** Footer layout. `extension` separates the secondary and primary actions; defaults to `default`. */
  variant?: 'default' | 'extension';
};

/** Props for `Modal.Trigger` — the Radix Dialog trigger. */
export type ModalTriggerProps = ComponentPropsWithoutRef<typeof ModalPrimitive.Trigger>;

/** Props for `Modal.Title`. */
export type ModalTitleProps = ComponentPropsWithoutRef<typeof ModalPrimitive.Title>;

/** Props for `Modal.Description`. */
export type ModalDescriptionProps = ComponentPropsWithoutRef<typeof ModalPrimitive.Description>;

/** Props for `Modal.Overlay` — the scrim behind the content. */
export type ModalOverlayProps = ComponentPropsWithoutRef<typeof ModalPrimitive.Overlay> &
  MotionProps;
