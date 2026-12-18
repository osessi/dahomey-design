"use client";

/**
 * Stamp Card demo, from tweenly (https://trytweenly.vercel.app).
 * Copyright (c) 2026 Manjunath Irukulla. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The stamp card with its docs defaults, in Dahomey's sample content: a stamp of Bénin, glare off.
import { StampCard } from "@/registry/dahomey/tweenly/stamp-card/stamp-card";

export default function StampCardDemo() {
  return <StampCard title="Ganvié" value="250 F" country="Bénin" caption="Lake Nokoué" glare={false} />;
}
