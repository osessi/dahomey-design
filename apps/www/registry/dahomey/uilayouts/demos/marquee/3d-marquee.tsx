'use client';

/**
 * 3d-marquee, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Marquee } from '../../ui/marquee';

const logos = [
  {
    name: 'Microsoft',
    img: '/demo-media/render-rocket.webp',
  },
  {
    name: 'Apple',
    img: '/demo-media/render-rocket.webp',
  },
  {
    name: 'Google',
    img: '/demo-media/render-rocket.webp',
  },
  {
    name: 'Facebook',
    img: '/demo-media/render-rocket.webp',
  },
  {
    name: 'LinkedIn',
    img: '/demo-media/render-rocket.webp',
  },
  {
    name: 'Twitter',
    img: '/demo-media/render-rocket.webp',
  },
];

const Marquee3D = () => {
  return (
    <div className='relative flex h-full w-96 mx-auto flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-surface-1 px-10'>
      <div className='flex flex-row gap-4 perspective-near'>
        <Marquee
          className='h-96 justify-center overflow-hidden [--duration:60s] [--gap:1rem]'
          vertical
          style={{
            transform:
              'translateX(0px) translateY(0px) translateZ(-50px) rotateX(0deg) rotateY(-20deg) rotateZ(10deg) scale(1.5)',
          }}
        >
          {logos.map((data) => (
            <img
              key={data.name}
              src={data.img}
              alt={data.name}
              className='mx-auto h-full w-3/4 cursor-pointer rounded-xl border border-border transition-all duration-300 hover:ring-1 hover:ring-border'
            />
          ))}
        </Marquee>
      </div>

      <div className='pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-surface-1'></div>
      <div className='pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-linear-to-l from-surface-1'></div>
    </div>
  );
};

export default Marquee3D;
