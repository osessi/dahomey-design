"use client";

/**
 * Frost Tiles demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BarChart3, Cloud, FileText, Heart, NotebookPen, Sparkles } from "lucide-react";
import { FrostTiles } from "@/registry/dahomey/glint/frost-tiles";

const items = [
  { icon: <FileText />, label: "Files", color: "var(--primary)" },
  { icon: <NotebookPen />, label: "Notes", color: "var(--brand-2)" },
  { icon: <Heart />, label: "Health", color: "var(--destructive)" },
  { icon: <Cloud />, label: "Weather", color: "var(--primary)" },
  { icon: <Sparkles />, label: "Magic", color: "var(--primary)" },
  { icon: <BarChart3 />, label: "Stats", color: "var(--brand-3)" },
];

export default function Demo(p: Record<string, unknown>) {
  return <FrostTiles items={items} {...p} />;
}
