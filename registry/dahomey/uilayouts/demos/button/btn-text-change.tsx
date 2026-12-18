'use client';

/**
 * btn-text-change, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonTextChange = () => {
  return (
    <>
      <button className='group relative h-12 rounded-full border-2 border-primary bg-linear-to-r from-background to-background px-5 text-foreground'>
        <span className='relative inline-flex overflow-hidden'>
          <div className='translate-y-0 skew-y-0 transition duration-500 group-hover:-translate-y-[110%] group-hover:skew-y-12'>
            Contact me
          </div>
          <div className='absolute translate-y-[114%] skew-y-12 transition duration-500 group-hover:translate-y-0 group-hover:skew-y-0'>
            Contact me
          </div>
        </span>
      </button>
    </>
  );
};

export default ButtonTextChange;
