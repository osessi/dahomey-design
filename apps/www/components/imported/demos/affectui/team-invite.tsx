"use client";

/**
 * team-invite demo, from affectUI (https://www.affectui.com).
 * Copyright (c) 2026 Florian Höller (adfects). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The usage example of affectUI's docs for Team Invite; the teammates' photos are Dahomey's bot avatars.
import { TeamInvite } from "@/registry/dahomey/affectui/team-invite";

export default function TeamInvitePreview() {
  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <TeamInvite
        avatars={[
          { src: "/demo-media/avatars/bot-orb.webp", name: "Aïcha" },
          { src: "/demo-media/avatars/bot-cube.webp", name: "Koffi" },
          { src: "/demo-media/avatars/bot-capsule.webp", name: "Léa" },
        ]}
      />
    </div>
  );
}
