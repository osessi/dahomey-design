'use client';

/**
 * btn-hover-multiple, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonHoverMultiple = () => {
  return (
    <>
      <button className='group relative'>
        <div
          className='relative z-10 inline-flex h-12 items-center justify-center overflow-hidden rounded-full
        bg-linear-to-r   from-background to-background dark:border-[var(--primary)] border-2 border-primary 
         bg-transparent px-6 font-medium  text-foreground  transition-all duration-300 group-hover:-translate-x-3 group-hover:-translate-y-3'
        >
          Contact me
        </div>
        <div className='absolute inset-0 z-0 h-full w-full rounded-full transition-all duration-300 group-hover:-translate-x-3 group-hover:-translate-y-3 group-hover:[box-shadow:5px_5px_var(--primary),10px_10px_var(--primary),15px_15px_var(--primary)]'></div>
      </button>
    </>
  );
};

export default ButtonHoverMultiple;
