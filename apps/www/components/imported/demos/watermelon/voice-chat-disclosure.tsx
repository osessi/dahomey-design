"use client";

/**
 * Voice Chat Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { VoiceChatDisclosure } from "@/registry/dahomey/watermelon/voice-chat-disclosure";

const myUsers = [
  {
    id: 1,
    name: 'Oğuz',
    img: '/demo-media/render-camera.webp',
    active: true,
  },
  { id: 2, name: 'Ashish', img: '/demo-media/render-speaker.webp' },
  { id: 3, name: 'Mariana', img: '/demo-media/render-camera.webp' },
  { id: 4, name: 'MDS', img: '/demo-media/render-microphone.webp' },
  { id: 5, name: 'Ana', img: '/demo-media/render-envelope.webp' },
  {
    id: 6,
    name: 'Natko',
    img: '/demo-media/render-fa-sign.webp',
    active: true,
  },
  { id: 7, name: 'Afshin', img: '/demo-media/render-cowrie.webp' },
];

function VoiceChatDisclosureDemo() {
  return (
    <div className="flex items-center justify-center">
      <VoiceChatDisclosure users={myUsers} />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="voice-chat-disclosure">
      <VoiceChatDisclosureDemo />
    </ScopedLayoutGroup>
  );
}
