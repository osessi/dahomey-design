"use client";

/**
 * Photothèque demo, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import App from '@/registry/dahomey/reactaria/photo-library/app';

// The docs example « Photo Library »: the app itself.
export default function Demo() {
  return (
    <div className="w-full">
      <App />
    </div>
  );
}