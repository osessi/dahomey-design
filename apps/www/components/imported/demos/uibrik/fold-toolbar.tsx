"use client";

/**
 * Fold Toolbar demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Square as IconSquare, Circle as IconCircle } from "lucide-react";
import { FoldToolbar } from "@/registry/dahomey/uibrik/fold-toolbar/fold-toolbar";

const tools = [
  { value: "square", label: "Rectangle", icon: <IconSquare strokeWidth={1.75} /> },
  { value: "circle", label: "Ellipse", icon: <IconCircle strokeWidth={1.75} /> },
  // …3 more
];

export default function Preview() {
  return (
    <>
    <FoldToolbar
      tools={tools}
      label="Shapes"
      direction="right"
      size={40}
      radius={12}
      duration={0.35}
      accent="var(--primary)"
      closeOnSelect
      defaultOpen={false}
      onPick={(value) => {}}
    />
    </>
  );
}
