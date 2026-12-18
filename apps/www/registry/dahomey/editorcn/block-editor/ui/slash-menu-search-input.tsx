/**
 * Éditeur par blocs (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "./utils";

export type SlashMenuSearchInputProps =
  React.InputHTMLAttributes<HTMLInputElement>;

const SlashMenuSearchInput = React.forwardRef<
  HTMLInputElement,
  SlashMenuSearchInputProps
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    type="text"
    className={cn(
      "block-editor-slash-menu-search-input h-full w-full min-w-0 border-none bg-transparent text-sm [font-family:inherit] text-popover-foreground placeholder:text-muted-foreground outline-none",
      className
    )}
    {...props}
  />
));
SlashMenuSearchInput.displayName = "SlashMenuSearchInput";

export { SlashMenuSearchInput };
