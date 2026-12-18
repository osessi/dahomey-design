/**
 * hovercard4, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowBigDown, ArrowRight, ChevronRight, ChevronsRight, Heart } from 'lucide-react';
import Image from 'next/image';
import React, { useState } from 'react';

function HoverCard4() {
  return (
    <>
      <div className='w-[90%] relative mt-4 group mx-auto bg-background border overflow-hidden rounded-md text-foreground'>
        <figure className='w-full h-62 rounded-md overflow-hidden'>
          <Image
            src={
              '/demo-media/render-rosette.webp'
            }
            alt='shoes'
            width={600}
            height={600}
            className='h-full w-full scale-105 group-hover:scale-100 rounded-lg object-cover transition-all duration-300'
          />
        </figure>
        <div className='p-4 space-y-1 transition-all duration-300'>
          <span className='text-sm'>9 des 2023</span>
          <h2 className='text-lg font-medium capitalize'>
            Learn why UI/UX Important and How Implement well in your site.
          </h2>
          <a
            href='#'
            className='bg-brand-3/70 w-fit text-base rounded-md text-primary font-normal p-2 flex justify-center'
          >
            Read Story
            <span className='relative'>
              <ChevronRight className='group-hover:opacity-0 opacity-100 translate-y-0 group-hover:translate-y-2 transition-all duration-300' />
              <ChevronsRight className='absolute top-0 group-hover:opacity-100 opacity-0 translate-y-2 group-hover:translate-y-0 transition-all duration-300' />
            </span>
          </a>
        </div>
      </div>
    </>
  );
}

export default HoverCard4;
