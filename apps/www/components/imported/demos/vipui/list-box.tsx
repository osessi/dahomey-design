"use client";

/**
 * Liste de choix demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ListBox, ListBoxItem } from "@/registry/dahomey/vipui/ui/list-box";

function ListBoxDemo() {
  return (
    <div className="w-full max-w-xs">
      <ListBox
        aria-label="Team"
        selectionMode="single"
        defaultSelectedKeys={["design"]}
      >
        <ListBoxItem id="design">Design</ListBoxItem>
        <ListBoxItem id="engineering">Engineering</ListBoxItem>
        <ListBoxItem id="research">Research</ListBoxItem>
      </ListBox>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Liste de choix</h2>
      <ListBoxDemo />
    </>
  );
}
