/**
 * Default Avatar, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/dahomey/avatar";

export default function AvatarDemo() {
  return (
    <Avatar>
      <AvatarImage alt="Portrait de Koffi Mensah" src="/demo-media/avatars/bot-drone.webp" />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
  );
}
