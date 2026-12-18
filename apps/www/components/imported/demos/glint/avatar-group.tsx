"use client";

/**
 * Avatar Group demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AvatarGroup } from "@/registry/dahomey/glint/avatar-group";

const people = [
  { name: "Maya Chen", src: "/demo-media/avatars/bot-orb.webp" },
  { name: "Jonas Weber", src: "/demo-media/avatars/bot-capsule.webp" },
  { name: "Priya Raman", src: "/demo-media/avatars/bot-cube.webp" },
  { name: "Leo Martins" },
  { name: "Aiko Tanaka", src: "/demo-media/avatars/bot-android.webp" },
  { name: "Samuel Okafor", src: "/demo-media/avatars/bot-blob.webp" },
  { name: "Clara Nilsson", src: "/demo-media/avatars/bot-drone.webp" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex w-full max-w-lg items-center justify-between gap-6 rounded-2xl border border-border bg-card p-5 shadow-xl">
      <div className="shrink-0">
        <p className="text-sm font-semibold text-foreground">Design review</p>
        <p className="text-xs text-muted-foreground">Today, 3:00 PM · 7 attending</p>
      </div>
      <AvatarGroup people={people} {...p} />
    </div>
  );
}
