"use client";

/**
 * Dock Shelf Lean demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShelfCant, type ShelfCantItem } from "@/registry/dahomey/helpmarq/dock-shelf-lean";

const ITEMS: ShelfCantItem[] = [
  { id: "finder", label: "Finder", icon: "Fi" },
  { id: "mail", label: "Mail", icon: "Ma" },
  { id: "notes", label: "Notes", icon: "No" },
  { id: "calendar", label: "Calendar", icon: "Ca" },
  { id: "terminal", label: "Terminal", icon: "Te" },
  { id: "music", label: "Music", icon: "Mu" },
  { id: "photos", label: "Photos", icon: "Ph" },
];

export default function ShelfCantDemo() {
  return (
    <div className="flex min-h-[420px] items-center justify-center p-8">
      <ShelfCant items={ITEMS} label="Favorites" />
    </div>
  );
}
