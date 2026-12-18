'use client';

/**
 * btn-creative-top, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';

function ButtonCreativeTop() {
  return (
    <>
      <div className='group relative cursor-pointer p-2 w-32 border bg-surface-1 rounded-full overflow-hidden text-foreground text-center font-semibold'>
        <span className='translate-y-0 group-hover:-translate-y-12 group-hover:opacity-0 transition-all duration-300 inline-block'>
          Our Work
        </span>
        <div className='flex gap-2 text-background bg-brand-3/70 z-10 items-center absolute left-0 top-0 h-full w-full justify-center translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 rounded-full group-hover:rounded-none'>
          <span>Our Work</span>
        </div>
      </div>
    </>
  );
}

export default ButtonCreativeTop;
