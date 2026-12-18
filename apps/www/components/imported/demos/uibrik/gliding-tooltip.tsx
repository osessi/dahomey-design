"use client";

/**
 * Gliding Tooltip demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bold, Code, Italic, Link, List, Underline } from "lucide-react";
import { GlidingTooltip } from "@/registry/dahomey/uibrik/gliding-tooltip/gliding-tooltip";

const TOOLS = [
  { icon: Bold, label: "Bold", shortcut: "⌘B" },
  { icon: Italic, label: "Italic", shortcut: "⌘I" },
  { icon: Underline, label: "Underline", shortcut: "⌘U" },
  { icon: Link, label: "Add link", shortcut: "⌘K" },
  { icon: List, label: "Bulleted list" },
  { icon: Code, label: "Inline code", shortcut: "⌘E" },
];

// The page's usage example: a row of icon buttons sharing one tooltip that glides between them.
export default function Preview() {
  return (
    <GlidingTooltip side="top" delay={500} duration={0.28} offset={8} highlight label="Formatting" className="rounded-xl bg-surface-1 p-1">
      {TOOLS.map(({ icon: Icon, label, shortcut }) => (
        <button key={label} type="button" aria-label={label} data-shortcut={shortcut} className="grid size-9 place-items-center rounded-lg text-muted-foreground">
          <Icon size={18} />
        </button>
      ))}
    </GlidingTooltip>
  );
}
