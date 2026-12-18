"use client";

/**
 * Tooltip demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShieldCheck } from "lucide-react";

import { Button } from "@/registry/dahomey/neobrutal/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/dahomey/neobrutal/tooltip";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button variant="noShadow" size="icon" aria-label="Registry verification status" />
          }
        >
          <ShieldCheck aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>
          <p>Verified in fresh web and desktop projects.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
