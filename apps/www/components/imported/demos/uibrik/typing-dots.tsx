"use client";

/**
 * Typing Dots demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TypingDots } from "@/registry/dahomey/uibrik/typing-dots/typing-dots";

const messages = ["Hey! Just landed.", "Grabbing a coffee,  then I'll head your way.", "Twenty minutes?"];

export default function Preview() {
  return (
    <>
    <TypingDots
      messages={messages}
      typingDuration={1.4}
      gap={0.5}
      loop
      holdDuration={2.4}
      maxWidth={260}
      radius={20}
    />
    </>
  );
}
