"use client";

/**
 * Expandable Control, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bell, X } from "lucide-react";
import {
  ExpandableButton,
  ExpandableChip,
} from "../../motion/expandable-control";

export function ExpandableControlPreview() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-2">
        <ExpandableButton
          icon={<Bell className="size-4" />}
          label="Notifications"
        />
      </div>
      <div className="flex items-center gap-2">
        <ExpandableChip
          label="Design"
          actionIcon={<X className="size-3.5" />}
          actionLabel="Remove Design"
        />
      </div>
    </div>
  );
}
