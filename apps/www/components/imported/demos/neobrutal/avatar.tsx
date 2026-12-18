"use client";

/**
 * Avatar demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/registry/dahomey/neobrutal/avatar";

export default function AvatarDemo() {
  return (
    <div className="flex items-center gap-6">
      {(
        [
          { size: "sm", label: "Small" },
          { size: "default", label: "Default" },
          { size: "lg", label: "Large" },
        ] as const
      ).map(({ size, label }) => (
        <div key={size} className="grid justify-items-center gap-3">
          <Avatar size={size}>
            <AvatarImage src="/demo-media/avatars/bot-orb.webp" alt="Koffi Mensah" />
            <AvatarFallback>
              <span aria-hidden="true">KM</span>
              <span className="sr-only">Koffi Mensah</span>
            </AvatarFallback>
            <AvatarBadge>
              <span className="sr-only">Online</span>
            </AvatarBadge>
          </Avatar>
          <span className="text-xs font-medium">{label}</span>
        </div>
      ))}
    </div>
  );
}
