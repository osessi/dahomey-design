"use client";

/**
 * Archive Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArchiveButton } from "@/registry/dahomey/uibrik/archive-button/archive-button";

export default function Preview() {
  return (
    <>
    <ArchiveButton
      label="Archive"
      archivedLabel="Archived"
      undoLabel="Undo"
      undoWindow={5}
      pauseOnHover
      resetAfter={2}
      color="var(--primary)"
      size="md"
      onArchive={() => {}}
      onUndo={() => {}}
      onCommit={() => {}}
    />
    </>
  );
}
