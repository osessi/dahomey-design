'use client';

/**
 * image-mousetrail-disappear, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ImageMouseTrail from '../../ui/mousetrail';

const images = [
  '/demo-media/render-cowrie.webp',
  '/demo-media/render-bulb.webp',
  '/demo-media/render-calabash.webp',
  '/demo-media/render-bell.webp',
  '/demo-media/render-cowrie.webp',
  '/demo-media/render-mouse.webp',
  '/demo-media/render-bot-cube.webp',
  '/demo-media/render-magnifier.webp',
  '/demo-media/render-bot-android.webp',
];
export default function DisappearImages() {
  return (
    <section>
      <ImageMouseTrail
        items={images}
        maxNumberOfImages={5}
        distance={25}
        imgClass='sm:w-40 w-28 sm:h-48 h-36'
        fadeAnimation={true}
      >
        <article className='mx-auto w-fit rounded-lg bg-background/90 px-5 py-4 text-foreground'>
          <h2 className='lg:text-4xl md:text-3xl text-xl text-center font-semibold'>
            ✨ Experience Interactive Designs with <br />
            Dynamic Mouse Trails
          </h2>
        </article>
      </ImageMouseTrail>
    </section>
  );
}
