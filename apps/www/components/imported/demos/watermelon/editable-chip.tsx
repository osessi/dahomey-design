"use client";

/**
 * Editable Chip (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EditableChip } from "@/registry/dahomey/watermelon/editable-chip";

function EditableChipDemo() {
  return (
    <EditableChip
      defaultLabel="Favorites"
      onChange={(value) => console.log('Saved:', value)}
    />
  );
}

export default EditableChipDemo;
