"use client";

/**
 * Liquid Segments, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArchiveIcon, CalendarDaysIcon, ChartGanttIcon, InboxIcon, KanbanIcon, ListIcon, StarIcon } from "lucide-react";
import { useState } from "react";
import { LiquidSegments } from "./liquid-segments";

export default function LiquidSegmentsDemo() {
  const [folder, setFolder] = useState("inbox");

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <LiquidSegments
        aria-label="Folder"
        onValueChange={setFolder}
        options={[
          { value: "inbox", label: "Inbox", icon: <InboxIcon />, count: 12 },
          { value: "starred", label: "Starred", icon: <StarIcon />, count: 3 },
          { value: "archive", label: "Archive", icon: <ArchiveIcon /> },
        ]}
        value={folder}
      />
      <LiquidSegments
        aria-label="Billing period"
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly" },
        ]}
        size="sm"
      />
      <LiquidSegments
        aria-label="Layout"
        defaultValue="board"
        fullWidth
        options={[
          { value: "list", label: "List", icon: <ListIcon /> },
          { value: "board", label: "Board", icon: <KanbanIcon /> },
          { value: "calendar", label: "Calendar", icon: <CalendarDaysIcon /> },
          { value: "timeline", label: "Timeline", icon: <ChartGanttIcon /> },
        ]}
      />
      <p className="text-muted-foreground text-xs">Click, use arrow keys, or drag the pill across.</p>
    </div>
  );
}
