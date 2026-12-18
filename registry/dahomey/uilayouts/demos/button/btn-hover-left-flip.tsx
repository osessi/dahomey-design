'use client';

/**
 * btn-hover-left-flip, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonHoverLeftFlip = () => {
  return (
    <>
      <button className='group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md border-2 border-primary font-medium'>
        <div className='inline-flex h-12 translate-x-0 items-center justify-center bg-linear-to-r from-background to-background px-6 text-primary transition group-hover:-translate-x-[150%]'>
          Hover me
        </div>
        <div className='absolute inline-flex h-12 w-full translate-x-full items-center justify-center bg-primary px-6 text-background transition duration-300 group-hover:translate-x-0'>
          Hover me
        </div>
      </button>
    </>
  );
};

export default ButtonHoverLeftFlip;
