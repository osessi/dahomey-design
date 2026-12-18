"use client";

/**
 * Shuffle Pinned List (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {ShufflePinnedList} from "@/registry/dahomey/watermelon/shuffle-pinned-item";

const items = [
  { id: "1", text: "Daily Fitness Tracker", isPinned: false },
  { id: "2", text: "Voice Command Tips", isPinned: false },
  { id: "3", text: "Shortcuts guide", isPinned: false },
  { id: "4", text: "Focus Mode Ideas", isPinned: false },
  { id: "5", text: "50 Productivity Hacks", isPinned: false },
  { id: "6", text: "Lunch Recipe Ideas", isPinned: false },
  { id: "7", text: "Snack Ideas For Kids", isPinned: false },
];

export default function ShufflePinnedListDemo() {
  return (
    <div className="theme-injected flex justify-center items-center">
      <ShufflePinnedList
        items={items}
        onPinChange={(updated: any) => console.log("Updated Items:", updated)}
        onShuffle={(current: any) => console.log("Shuffled Hero Item:", current)}
      />
    </div>
  );
}