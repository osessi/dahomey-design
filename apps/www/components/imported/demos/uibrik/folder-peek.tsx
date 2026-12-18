"use client";

/**
 * Folder Peek demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FolderPeek } from "@/registry/dahomey/uibrik/folder-peek/folder-peek";

const files = [
  { name: "Brand guidelines.pdf", meta: "2.4 MB" },
  { name: "Q3 roadmap.key", meta: "8.1 MB" },
  // …2 more
];

export default function Preview() {
  return (
    <>
    <FolderPeek
      name="Launch assets"
      color="var(--border)"
      rise={44}
      fan={7}
      tilt={22}
      parallax
      droppable
      maxRows={5}
      files={files}
      onSelect={(file, index) => {}}
      onAdd={(files) => {}}
    />
    </>
  );
}
