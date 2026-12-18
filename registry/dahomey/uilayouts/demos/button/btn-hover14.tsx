'use client';

/**
 * btn-hover14, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight } from 'lucide-react';

const ButtonHover14 = () => {
  return (
    <>
      <button className='group cursor-pointer slide-anime px-5 py-3 rounded-full w-[180px] shadow bg-primary-base text-primary flex justify-between items-center font-semibold'>
        Schedule Call{' '}
        <div className='group-hover:translate-x-2 transition-all'>
          <ArrowRight />
        </div>
      </button>
    </>
  );
};

export default ButtonHover14;
