'use client';

/**
 * Table, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { TableFootProps } from './Table.types';

export const TableFoot = ({ children, className, ...props }: TableFootProps) => {
  return (
    <tfoot data-slot="table-foot" {...props} className={className}>
      {children}
    </tfoot>
  );
};

TableFoot.displayName = 'Table.Foot';
