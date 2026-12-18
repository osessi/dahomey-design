"use client";

/**
 * Tableau kanban, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SignalHigh as CellSignalHighIcon, SignalLow as CellSignalLowIcon, SignalMedium as CellSignalMediumIcon, OctagonAlert as WarningOctagonIcon } from "lucide-react";
import { cn } from "../../ui/utils";
import { type Label, labels, type Priority, priorities } from "./data";

const priorityIcons = {
  urgent: WarningOctagonIcon,
  high: CellSignalHighIcon,
  medium: CellSignalMediumIcon,
  low: CellSignalLowIcon,
} satisfies Record<Priority, unknown>;

export function PriorityIcon({
  priority,
  className,
}: {
  priority: Priority;
  className?: string;
}) {
  const Icon = priorityIcons[priority];
  return (
    <Icon
      size={16}
      fill={priority === "urgent" ? "currentColor" : "none"} strokeWidth={priority === "urgent" ? 2 : 2.5}
      aria-hidden="true"
      className={cn(
        "shrink-0",
        priority === "urgent" ? "text-destructive" : "text-muted-foreground",
        className,
      )}
    />
  );
}

export function priorityName(priority: Priority) {
  return priorities.find((item) => item.id === priority)?.name ?? "";
}

export function labelName(label: Label) {
  return labels.find((item) => item.id === label)?.name ?? "";
}
