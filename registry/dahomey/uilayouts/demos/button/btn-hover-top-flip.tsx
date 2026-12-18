'use client';

/**
 * btn-hover-top-flip, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonHoverTopFlip = () => {
  return (
    <>
      <button className='group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md border-2 border-primary font-medium'>
        <div className='inline-flex h-12 translate-y-0 items-center justify-center bg-linear-to-r from-background to-background px-6 text-foreground transition group-hover:-translate-y-[150%]'>
          Contact me
        </div>
        <div className='absolute inline-flex h-12 w-full translate-y-full items-center justify-center bg-primary px-6 text-background transition duration-300 group-hover:translate-y-0'>
          Contact me
        </div>
      </button>
    </>
  );
};

export default ButtonHoverTopFlip;
