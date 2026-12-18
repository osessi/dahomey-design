/**
 * stripecard2, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronsRight } from 'lucide-react';
import Image from 'next/image';
import React from 'react';

function StripeCard() {
  return (
    <>
      <div className='w-[400px] relative mt-4 h-[400px] group mx-auto bg-background border overflow-hidden rounded-md text-foreground'>
        <figure className='w-full h-full rounded-md overflow-hidden'>
          <Image
            src={
              '/demo-media/render-calabash.webp'
            }
            alt='shoes'
            width={600}
            height={600}
            className='h-full w-full scale-105 group-hover:scale-100 rounded-lg object-cover transition-all duration-300'
          />
        </figure>
        <div className='absolute top-0 left-0 w-full h-full transition-all duration-300 bg-linear-to-b from-brand-3/15 via-brand-3/36 to-brand-3'></div>
        <article className='p-4 space-y-2 absolute -bottom-10 group-hover:bottom-0 transition-all duration-300'>
          <h2 className='text-2xl font-semibold capitalize w-[90%]'>
            Learn why going to the mountains can change your thoughts and lifestyle forever
          </h2>
          <a
            href='#'
            className='text-base text-primary font-normal group-hover:opacity-100 opacity-0 translate-y-2 group-hover:translate-y-0 pt-2 flex gap-1 transition-all duration-300'
          >
            Read Story
            <span>
              <ChevronsRight />
            </span>
          </a>
        </article>
      </div>
    </>
  );
}

export default StripeCard;
