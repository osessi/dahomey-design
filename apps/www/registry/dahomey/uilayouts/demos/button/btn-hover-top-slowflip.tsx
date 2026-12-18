'use client';

/**
 * btn-hover-top-slowflip, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonHoverTopSlowFlip = () => {
  return (
    <>
      <button className='group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md border-2 border-primary font-medium'>
        <div className='inline-flex h-12 translate-y-0 items-center justify-center px-6 bg-linear-to-r text-foreground transition duration-500 group-hover:-translate-y-[150%]'>
          Hover me
        </div>
        <div className='absolute inline-flex h-12 w-full translate-y-full items-center justify-center text-background transition duration-500 group-hover:translate-y-0'>
          <span className='absolute h-full w-full translate-y-full skew-y-12 scale-y-0 bg-primary transition duration-500 group-hover:translate-y-0 group-hover:scale-150'></span>
          <span className='z-10'>Hover me</span>
        </div>
      </button>
    </>
  );
};

export default ButtonHoverTopSlowFlip;
