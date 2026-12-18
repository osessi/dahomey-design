"use client";

/**
 * Availability Card demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AvailabilityCard } from "@/registry/dahomey/devsloka/ui/availability-card";

export default function AvailabilityCardDemo() {
  return (
    <AvailabilityCard
      name="Aïcha Bello"
      role="Software Engineer"
      avatar={{
        src: "/demo-media/avatars/bot-orb.webp",
        alt: "Portrait of Aïcha Bello",
      }}
      timeZone="Africa/Porto-Novo"
      hireHref="#"
      email="hello@lagune.example"
      note="Currently High on Creativity"
    />
  );
}
