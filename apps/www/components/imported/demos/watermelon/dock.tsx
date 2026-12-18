"use client";

/**
 * Dock Component (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Dock } from "@/registry/dahomey/watermelon/dock";
import { Search as Search01Icon, StickyNote as NoteIcon, Settings as Settings01Icon, SquarePlus as AddSquareIcon, MessageSquareDot as MessageNotification01Icon } from "lucide-react";

const items = [
  { id: 1, Icon: ()=> <Search01Icon  size={26} /> },
  { id: 2, Icon: ()=> <NoteIcon  size={26} /> },
  { id: 3, Icon: ()=> <AddSquareIcon  size={26} /> },
  { id: 4, Icon: ()=> <MessageNotification01Icon  size={26} /> },
  { id: 5, Icon: ()=> <Settings01Icon  size={26} /> },
]

export default function DockDemo() {
  return (
    <div>
      <Dock items={items} />
    </div>
  );
}
