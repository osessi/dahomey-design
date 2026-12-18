'use client';

/**
 * btn-hover-outline, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronsRight } from 'lucide-react';

const ButtonHoverOutLine = () => {
  return (
    <>
      <a
        className='flex gap-2 cursor-pointer px-4 py-3 bg-foreground hover:bg-surface-1 hover:text-foreground text-background border-foreground transition-all border-2 rounded-full font-semibold'
        href='#'
      >
        Know More
        <ChevronsRight />
      </a>
    </>
  );
};

export default ButtonHoverOutLine;
