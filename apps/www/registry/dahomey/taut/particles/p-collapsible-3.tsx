/**
 * p-collapsible-3, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronDownIcon } from "lucide-react";
import { Button } from "../ui/button";
import {
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFramePanel,
  CardFrameTitle,
} from "../ui/card";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { Separator } from "../ui/separator";

const checks = [
  { label: "Type check", status: "Passed" },
  { label: "Registry build", status: "Passed" },
  { label: "Bundle size", status: "1.2 kB" },
];

export default function Particle() {
  return (
    <CardFrame className="w-full">
      <Collapsible defaultOpen>
        <CardFrameHeader>
          <CardFrameTitle>Production deploy</CardFrameTitle>
          <CardFrameDescription>3 checks completed in 42s</CardFrameDescription>
          <CardFrameAction>
            <CollapsibleTrigger
              aria-label="Toggle deployment checks"
              render={<Button size="icon-sm" variant="ghost" />}
            >
              <ChevronDownIcon className="size-4 in-data-panel-open:rotate-180 transition-transform duration-200" />
            </CollapsibleTrigger>
          </CardFrameAction>
        </CardFrameHeader>
        <CollapsiblePanel>
          <CardFramePanel className="py-2">
            {checks.map((check, index) => (
              <div key={check.label}>
                {index > 0 && <Separator />}
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span>{check.label}</span>
                  <span className="font-mono text-muted-foreground text-xs">
                    {check.status}
                  </span>
                </div>
              </div>
            ))}
          </CardFramePanel>
        </CollapsiblePanel>
      </Collapsible>
    </CardFrame>
  );
}
