"use client";

/**
 * Dropdown menu demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a real trigger button.
import { DropdownMenu } from "@/registry/dahomey/hairline/dropdown-menu";

export default function Demo() {
  return (
    <DropdownMenu
      trigger={
        <button type="button" aria-label="Plus d'actions" className="grid size-9 place-items-center rounded-lg bg-surface-2 text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
            <circle cx="3" cy="8" r="1.4" /><circle cx="8" cy="8" r="1.4" /><circle cx="13" cy="8" r="1.4" />
          </svg>
        </button>
      }
      items={[
        { id: "rename", label: "Renommer", shortcut: "F2", onSelect: () => {} },
        { id: "duplicate", label: "Dupliquer", shortcut: "⌘D", onSelect: () => {} },
        { type: "separator" },
        { id: "delete", label: "Supprimer", destructive: true, onSelect: () => {} },
      ]}
    />
  );
}
