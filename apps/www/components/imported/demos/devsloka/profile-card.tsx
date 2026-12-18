"use client";

/**
 * Profile Card demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProfileCard } from "@/registry/dahomey/devsloka/ui/profile-card";

function StudioAvatar() {
  return (
    <div className="flex size-full items-center justify-center bg-[linear-gradient(to_bottom,var(--foreground),var(--foreground))]">
      <img src="/demo-media/avatars/bot-cube.webp" alt="" className="size-full object-cover" />
    </div>
  );
}

export default function ProfileCardDemo() {
  return (
    <ProfileCard
      name="Atelier Lagune"
      handle="@atelierlagune"
      verified
      avatar={<StudioAvatar />}
      bio="Animated React components, blocks and backgrounds you copy into your project and own."
      stats={[
        { value: "90+", label: "Components" },
        { value: "12.4K", label: "Followers" },
      ]}
      link={{ href: "#", label: "lagune.example" }}
      accent="var(--primary)"
    />
  );
}
