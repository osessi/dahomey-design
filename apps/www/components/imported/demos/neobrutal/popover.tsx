"use client";

/**
 * Popover demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExternalLink } from "lucide-react";
import { Rosette as Check } from "@/registry/dahomey/neobrutal/kit/rosette";

import { Button } from "@/registry/dahomey/neobrutal/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/dahomey/neobrutal/popover";

const checks = ["Registry schema valid", "Web app built", "Desktop app built"];

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="noShadow" />}>View release status</PopoverTrigger>
      <PopoverContent className="w-[min(22rem,calc(100vw-2rem))]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <PopoverTitle>Release candidate</PopoverTitle>
            <PopoverDescription className="mt-1">
              All required consumer checks completed successfully.
            </PopoverDescription>
          </div>
          <span className="rounded-[6px] border-2 border-foreground bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">
            Ready
          </span>
        </div>
        <ul className="mt-4 divide-y-2 divide-foreground border-y-2 border-foreground">
          {checks.map((check) => (
            <li key={check} className="flex items-center gap-3 py-3 text-sm">
              <Check className="size-4 shrink-0" aria-hidden="true" />
              {check}
            </li>
          ))}
        </ul>
        <a
          href="#"
          className="mt-4 inline-flex items-center gap-2 font-bold underline underline-offset-4"
        >
          Review registry guidance
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </PopoverContent>
    </Popover>
  );
}
