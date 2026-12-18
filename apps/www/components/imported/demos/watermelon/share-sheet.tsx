"use client";

/**
 * share sheet (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShareSheet } from "@/registry/dahomey/watermelon/share-sheet";

const users = [
  {
    id: '1',
    name: 'Ashish Kashyap',
    avatar: '/demo-media/render-speaker.webp',
  },
  {
    id: '2',
    name: 'Nitish Khagwal',
    avatar: '/demo-media/render-camera.webp',
  },
  {
    id: '3',
    name: 'Rahul Bhadoriya',
    avatar: '/demo-media/render-hut.webp',
  },
  {
    id: '4',
    name: 'Sakshi Sharma',
    avatar: '/demo-media/render-mask.webp',
  },
  { id: '5', name: 'Vikas Raj', avatar: '/demo-media/render-hut.webp' },
];

function ShareSheetDemo() {
  return (
    <div className="flex w-full h-[500px] items-center justify-center bg-transparent font-sans">
      <ShareSheet
        users={users}
        onShareComplete={(user) => console.log(`Shared with ${user.name}`)}
      />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="share-sheet">
      <ShareSheetDemo />
    </ScopedLayoutGroup>
  );
}
