"use client";

/**
 * Inline Disclosure Menu (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Copy as Copy01Icon, Heart as FavouriteIcon, PencilLine as PencilEdit02Icon, Share2 as Share01Icon } from "lucide-react";
import { InlineDisclosureMenu } from "@/registry/dahomey/watermelon/inline-disclosure-menu";

const items = [
  { icon: <PencilEdit02Icon  />, label: "Edit" },
  { icon: <Copy01Icon  />, label: "Duplicate" },
  { icon: <FavouriteIcon  />, label: "Favourite" },
  { icon: <Share01Icon  />, label: "Share" },
];

export default function InlineDisclosureMenuDemo() {
  return (
    <div className="min-h-[50vh] sm:min-h-full px-4 flex items-center justify-center">
      <InlineDisclosureMenu
        menuItems={items}
        showDelete
        onDelete={() => console.log("Deleted")}
      />
    </div>
  );
}
