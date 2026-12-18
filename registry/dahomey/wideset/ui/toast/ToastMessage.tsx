'use client';

/**
 * Toast, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ToastMessageProps } from './Toast.types';

const ToastMessage = ({ children }: ToastMessageProps) => <>{children}</>;

ToastMessage.displayName = 'Toast.Message';

export { ToastMessage };
export type { ToastMessageProps };
