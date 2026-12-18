/**
 * Avatar with Number Badge, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/dahomey/avatar";
import { Badge } from "@/components/dahomey/badge";

const users = [
  { name: "Koffi Mensah", initials: "KM", count: "3" },
  { name: "maxleiter", initials: "ML", count: "12" },
];

export default function AvatarNumberBadgeDemo() {
  return (
    <div className="flex items-center gap-6">
      {users.map((user) => (
        <Avatar key={user.name} size="lg">
          <AvatarImage
            alt={`@${user.name}`}
            src={`/demo-media/avatars/bot-orb.webp`}
          />
          <AvatarFallback>{user.initials}</AvatarFallback>
          <Badge className="absolute -top-1.5 -right-1.5 z-10 min-w-5 px-1 tabular-nums ring-2 ring-background">
            {user.count}
          </Badge>
        </Avatar>
      ))}
    </div>
  );
}
