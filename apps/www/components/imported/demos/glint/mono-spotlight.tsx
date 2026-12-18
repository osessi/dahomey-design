"use client";

/**
 * Mono Spotlight demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { MonoSpotlight } from "@/registry/dahomey/glint/mono-spotlight";

const people = [
  ["Mara Quinn", "Design Engineer", "@mara", "var(--primary)"],
  ["Theo Lindqvist", "Backend Lead", "@theo", "var(--brand-3)"],
  ["Ines Duarte", "Product Designer", "@ines", "var(--primary)"],
  ["Kenji Mori", "Motion Designer", "@kenji", "var(--destructive)"],
  ["Sade Okafor", "Staff Engineer", "@sade", "var(--brand-2)"],
  ["Luca Ferri", "DevRel", "@luca", "var(--brand-3)"],
];
const images = demoImages(12, 480, 360).slice(6);
const items = people.map(([title, subtitle, handle, color], i) => ({ image: images[i], title, subtitle, handle, color }));

export default function Demo(p: Record<string, unknown>) {
  return <MonoSpotlight items={items} {...p} />;
}
