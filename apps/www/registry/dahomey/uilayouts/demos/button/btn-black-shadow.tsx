'use client';

/**
 * btn-black-shadow, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonBlackShadow = () => {
  return (
    <>
      <button className='group h-8 select-none rounded-lg bg-surface-1 dark:bg-linear-to-b px-3 text-sm leading-8 text-foreground shadow-[0_-1px_0_0px_#d4d4d8_inset,0_0_0_1px_#f4f4f5_inset,0_0.5px_0_1.5px_#fff_inset] dark:shadow-[0_-1px_0_1px_rgba(0,0,0,0.8)_inset,0_0_0_1px_var(--primary)_inset,0_0.5px_0_1.5px_#71717a_inset] hover:bg-surface-1 hover:via-foreground hover:to-foreground/80 active:shadow-[-1px_0px_1px_0px_#e4e4e7_inset,1px_0px_1px_0px_#e4e4e7_inset,0px_0.125rem_1px_0px_#d4d4d8_inset] dark:hover:bg-linear-to-b dark:active:shadow-[0_3px_0_0_rgba(0,0,0)_inset]'>
        <span className='block group-active:transform-[translate3d(0,1px,0)]'>Click me</span>
      </button>
    </>
  );
};

export default ButtonBlackShadow;
