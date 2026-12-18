"use client";

/**
 * Dropdown Menu demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { DropdownMenuItemConfig } from "@/registry/dahomey/smoothui/dropdown-menu";
import DropdownMenu from "@/registry/dahomey/smoothui/dropdown-menu";
import SmoothButton from "@/registry/dahomey/smoothui/smooth-button";

const items: DropdownMenuItemConfig[] = [
  {
    key: "profile",
    label: "Profile",
    onSelect: () => {},
    shortcut: "\u2318P",
  },
  {
    key: "settings",
    label: "Settings",
    onSelect: () => {},
    shortcut: "\u2318,",
  },
  { key: "sep-1", label: "", separator: true },
  {
    children: [
      { key: "invite", label: "Invite Members", onSelect: () => {} },
      { key: "manage", label: "Manage Team", onSelect: () => {} },
    ],
    key: "team",
    label: "Team",
  },
  { key: "sep-2", label: "", separator: true },
  {
    key: "logout",
    label: "Log Out",
    onSelect: () => {},
    shortcut: "\u2318Q",
    variant: "destructive",
  },
];

export default function DropdownMenuDemo() {
  return (
    <div className="flex w-full items-center justify-center p-8">
      <DropdownMenu items={items}>
        <SmoothButton type="button" variant="outline">
          Open Menu
        </SmoothButton>
      </DropdownMenu>
    </div>
  );
}
