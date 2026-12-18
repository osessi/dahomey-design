"use client";

/**
 * Expand Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Plus as IconPlus } from "lucide-react";
import { ExpandButton } from "@/registry/dahomey/uibrik/expand-button/expand-button";

export default function Preview() {
  return (
    <>
    <ExpandButton
      icon={<IconPlus size={20} />}
      label="New file"
      reveal="blur"
      variant="soft"
      size={40}
      radius={12}
      expanded={false}
      onClick={(event) => {}}
    />
    </>
  );
}
