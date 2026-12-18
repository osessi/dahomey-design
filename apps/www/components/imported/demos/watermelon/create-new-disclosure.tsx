"use client";

/**
 * Create New Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CreateNewDisclosure } from "@/registry/dahomey/watermelon/create-new-disclosure";
import { Award as Award01Icon, Calendar as Calendar04Icon, Flag as Flag02Icon, Folder as Folder01Icon, StickyNote as NoteIcon, ClipboardPen as TaskEdit01Icon } from "lucide-react";

const customItems = [
    { icon: <Folder01Icon  size={28} strokeWidth={1.5} />, label: "Project" },
    { icon: <TaskEdit01Icon  size={28} strokeWidth={1.5} />, label: "Task" },
    { icon: <NoteIcon  size={28} strokeWidth={1.5} />, label: "Note" },
    { icon: <Award01Icon  size={28} strokeWidth={1.5} />, label: "Goal" },
    { icon: <Flag02Icon  size={28} strokeWidth={1.5} />, label: "Milestone" },
    { icon: <Calendar04Icon  size={28} strokeWidth={1.5} />, label: "Reminder" },
];

function CreateNewDisclosureDemo() {
    return (
        <div className="flex items-center justify-center w-full px-4">
            <CreateNewDisclosure items={customItems} initialOpen={false} />
        </div>
    );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="create-new-disclosure">
      <CreateNewDisclosureDemo />
    </ScopedLayoutGroup>
  );
}
