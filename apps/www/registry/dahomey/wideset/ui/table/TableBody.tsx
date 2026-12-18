'use client';

/**
 * Table, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { TableBodyProps } from './Table.types';

export const TableBody = ({ children, className, ...props }: TableBodyProps) => {
  return (
    <tbody data-slot="table-body" {...props} className={cn(className)}>
      {children}
    </tbody>
  );
};

TableBody.displayName = 'Table.Body';
