/**
 * Avatar with Badge, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/dahomey/avatar";

export default function AvatarBadgeDemo() {
  return (
    <Avatar>
      <AvatarImage alt="Portrait de Koffi Mensah" src="/demo-media/avatars/bot-drone.webp" />
      <AvatarFallback>CN</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  );
}
