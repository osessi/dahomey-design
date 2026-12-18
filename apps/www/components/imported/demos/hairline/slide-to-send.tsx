"use client";

/**
 * Slide to send demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: the recipient's avatar is one of Dahomey's 3D bots.
import { SlideToSend } from "@/registry/dahomey/hairline/slide-to-send";
import "./_sounds";

export default function Demo() {
  return (
    <SlideToSend
      amount={240}
      to={{ name: "Awa Houngbo", avatar: "/demo-media/avatars/bot-orb.webp" }}
      onSend={() => new Promise<void>((resolve) => setTimeout(resolve, 900))}
    />
  );
}
