/**
 * Tooltip with Keyboard Shortcut, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SaveIcon } from "lucide-react";
import { Button } from "@/components/dahomey/button";
import { Kbd, KbdGroup } from "@/components/dahomey/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/dahomey/tooltip";

export default function TooltipWithShortcutDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>
          <SaveIcon />
          Save
        </TooltipTrigger>
        <TooltipContent>
          Save changes
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>S</Kbd>
          </KbdGroup>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
