/**
 * hovercard1, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MoveUpRight } from 'lucide-react';
import Image from 'next/image';
import React, { useState } from 'react';

function HoverCard1() {
  return (
    <>
      <article className={`relative pb-4 overflow-hidden`}>
        <div className='w-full rounded-md h-full overflow-hidden'>
          <Image
            src={
              '/demo-media/render-kora.webp'
            }
            alt={'image'}
            height={600}
            width={1200}
            className='h-full w-full object-cover rounded-xl hover:scale-100 scale-105 transition-all duration-300'
          />
        </div>
        <div className='absolute bottom-2 text-foreground w-full p-4 flex justify-between items-center'>
          <h3 className='sm:text-xl text-sm bg-foreground text-background rounded-xl p-2 px-4'>
            Distrokings
          </h3>

          <button className='group relative inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-primary font-medium text-background/70 border-2 transition-all duration-300 hover:w-24'>
            <div className='inline-flex whitespace-nowrap opacity-0 transition-all duration-200 group-hover:-translate-x-3 group-hover:opacity-100'>
              Visit
            </div>
            <div className='absolute right-3'>
              <MoveUpRight />
            </div>
          </button>
        </div>
      </article>
    </>
  );
}

export default HoverCard1;
