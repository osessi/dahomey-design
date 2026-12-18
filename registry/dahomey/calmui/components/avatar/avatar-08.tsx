/**
 * Avatar Group, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/dahomey/avatar";

const users = [
  { name: "Koffi Mensah", initials: "KM" },
  { name: "maxleiter", initials: "ML" },
  { name: "evilrabbit", initials: "ER" },
];

export default function AvatarGroupDemo() {
  return (
    <AvatarGroup>
      {users.map((user) => (
        <Avatar key={user.name}>
          <AvatarImage
            alt={`@${user.name}`}
            src={`/demo-media/avatars/bot-orb.webp`}
          />
          <AvatarFallback>{user.initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  );
}
