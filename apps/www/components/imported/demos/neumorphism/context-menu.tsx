"use client";

/**
 * Context Menu demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/registry/dahomey/neumorphism/context-menu";

export default function Example() {
  const [message, setMessage] = useState("Right-click the document, or focus it and press Shift+F10.");
  return (
    <div>
      <ContextMenu>
        <ContextMenuTrigger tabIndex={0} className="block p-6 focus-visible:ring-2 focus-visible:ring-[var(--ring)]">Document</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => setMessage("Document duplicated.")}>Duplicate</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p role="status">{message}</p>
    </div>
  );
}