/**
 * Scroll Area, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "./lib/utils";

function ScrollArea({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="scroll-area"
      className={cn(
        "relative overflow-auto rounded-[var(--neu-radius-surface)] [scrollbar-color:var(--muted-foreground)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--muted-foreground)]/45 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:size-2",
        className,
      )}
      {...props}
    />
  );
}

export { ScrollArea };
