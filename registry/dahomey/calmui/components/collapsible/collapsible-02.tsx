"use client";

/**
 * Collapsible Show More, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/dahomey/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../primitives/collapsible";

const VISIBLE_COUNT = 3;

const integrations = [
  { name: "Code host", description: "Sync issues and pull requests" },
  { name: "Team chat", description: "Send updates to channels" },
  { name: "Issue tracker", description: "Link projects and cycles" },
  { name: "Design files", description: "Embed designs in documents" },
  { name: "Wiki", description: "Import pages and databases" },
  { name: "Hosting", description: "Track deployments and previews" },
];

export default function CollapsibleShowMoreDemo() {
  const [isOpen, setIsOpen] = useState(false);

  const visibleItems = integrations.slice(0, VISIBLE_COUNT);
  const hiddenItems = integrations.slice(VISIBLE_COUNT);

  return (
    <Collapsible
      className="flex w-full max-w-sm flex-col gap-2"
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <ul className="flex flex-col gap-2">
        {visibleItems.map((item) => (
          <li className="rounded-lg border px-4 py-2.5" key={item.name}>
            <p className="font-medium text-sm">{item.name}</p>
            <p className="text-muted-foreground text-sm">{item.description}</p>
          </li>
        ))}
      </ul>
      <CollapsibleContent>
        <ul className="flex flex-col gap-2">
          {hiddenItems.map((item) => (
            <li className="rounded-lg border px-4 py-2.5" key={item.name}>
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-muted-foreground text-sm">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
      <CollapsibleTrigger
        render={<Button className="self-center" size="sm" variant="ghost" />}
      >
        {isOpen ? "Show less" : `Show ${hiddenItems.length} more`}
        <ChevronDown
          className={isOpen ? "rotate-180" : undefined}
          data-icon="inline-end"
        />
      </CollapsibleTrigger>
    </Collapsible>
  );
}
