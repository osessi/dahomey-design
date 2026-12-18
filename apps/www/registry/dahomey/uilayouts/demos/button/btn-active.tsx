'use client';

/**
 * button-active, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';

function ButtonActive() {
  return (
    <>
      <button className='group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md bg-linear-to-r from-background to-background dark:border-[var(--primary)] border-2 border-primary bg-transparent px-6 font-medium text-foreground transition-all duration-100 hover:[box-shadow:5px_5px_var(--primary)] translate-x-[3px] hover:translate-x-[0px] translate-y-[3px] hover:translate-y-[0px] [box-shadow:0px_0px_var(--primary)] dark:hover:[box-shadow:5px_5px_var(--primary)]dark:active:[box-shadow:0px_0px_var(--primary)] active:[box-shadow:0px_0px_var(--primary)] active:translate-y-[3px] active:translate-x-[3px]'>
        Contact me
      </button>
    </>
  );
}

export default ButtonActive;
