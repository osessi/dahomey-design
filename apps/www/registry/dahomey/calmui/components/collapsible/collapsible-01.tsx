"use client";

/**
 * Default Collapsible, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronsUpDown } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/dahomey/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../primitives/collapsible";

export default function CollapsibleDemo() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Collapsible
      className="w-[350px] space-y-2"
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <div className="flex items-center justify-between space-x-4 px-4">
        <h4 className="font-semibold text-sm">
          @koffi starred 3 repositories
        </h4>
        <CollapsibleTrigger render={<Button size="sm" variant="ghost" />}>
          <ChevronsUpDown className="h-4 w-4" />
          <span className="sr-only">Toggle</span>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-4 py-2 font-mono text-sm">
        @nokoue/primitives
      </div>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-4 py-2 font-mono text-sm">
          @nokoue/colors
        </div>
        <div className="rounded-md border px-4 py-2 font-mono text-sm">
          @nokoue/styles
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
