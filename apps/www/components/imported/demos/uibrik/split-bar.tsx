"use client";

/**
 * Split Bar demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitBar } from "@/registry/dahomey/uibrik/split-bar/split-bar";

const items = [
  { label: "Photos", value: 38.4 },
  { label: "Documents", value: 21.7 },
  // …3 more
];

export default function Preview() {
  return (
    <>
    <SplitBar
      title=""
      showList
      items={items}
      onSelect={(item) => {}}
    />
    </>
  );
}
