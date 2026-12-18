/**
 * Avatar with Ring, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/dahomey/avatar";

const sizes = ["sm", "default", "lg"] as const;

export default function AvatarRingDemo() {
  return (
    <div className="flex items-center gap-4">
      {sizes.map((size) => (
        <Avatar
          className="ring-2 ring-primary ring-offset-3 ring-offset-background"
          key={size}
          size={size}
        >
          <AvatarImage alt="Portrait de Koffi Mensah" src="/demo-media/avatars/bot-drone.webp" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
