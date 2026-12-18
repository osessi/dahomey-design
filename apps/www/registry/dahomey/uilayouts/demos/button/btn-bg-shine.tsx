'use client';

/**
 * btn-bg-shine, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const ButtonBackgroundShine = () => {
  return (
    <button className='inline-flex w-fit mx-auto h-12 animate-background-shine items-center justify-center rounded-md border-2 border-primary dark:bg-[linear-gradient(110deg,var(--primary),45%,var(--primary),55%,var(--primary))] bg-[linear-gradient(110deg,var(--primary),45%,var(--primary),55%,var(--primary))] bg-size-[200%_100%] px-6 font-medium text-background transition-colors focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-offset-background'>
      Click Me
    </button>
  );
};

export default ButtonBackgroundShine;
