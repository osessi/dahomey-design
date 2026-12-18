"use client";

import { Button } from "@/registry/dahomey/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/dahomey/ui/tooltip";

const ACTIONS = [
  { label: "Copier le lien", side: "top", path: "M9 15 15 9M10 6.5l1.5-1.5a4 4 0 0 1 5.5 5.5L15.5 12M14 17.5 12.5 19A4 4 0 0 1 7 13.5L8.5 12" },
  { label: "Partager", side: "bottom", path: "M12 4v11M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" },
  { label: "Archiver", side: "right", path: "M4 7h16M5 7v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7M10 12h4M3 4h18v3H3z" },
] as const;

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        {ACTIONS.map((a) => (
          <Tooltip key={a.label}>
            <TooltipTrigger aria-label={a.label} render={<Button variant="secondary" size="icon" />}>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d={a.path} />
              </svg>
            </TooltipTrigger>
            <TooltipContent side={a.side}>{a.label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
