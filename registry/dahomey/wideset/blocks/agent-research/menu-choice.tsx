'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import type { ReactNode } from 'react';

export function MenuChoice({
  value,
  onSelect,
  children,
}: {
  value: string;
  onSelect?: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.RadioItem value={value} onSelect={onSelect}>
      {children}
    </DropdownMenu.RadioItem>
  );
}
