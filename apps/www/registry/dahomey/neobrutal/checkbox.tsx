"use client";

/**
 * Checkbox, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { MinusIcon } from "lucide-react";
import { Rosette as CheckIcon } from "./kit/rosette";

import { cn } from "@/lib/utils";

function Checkbox({ className, nativeButton, render, ...props }: CheckboxPrimitive.Root.Props) {
  const usesDefaultButton = render === undefined;

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      nativeButton={nativeButton ?? usesDefaultButton}
      render={render ?? <button type="button" />}
      {...props}
      className={(state) =>
        cn(
          "peer relative flex size-4 shrink-0 items-center justify-center rounded-[6px] border-2 border-foreground bg-surface-1 outline-hidden transition-colors focus-visible:ring-1 focus-visible:ring-ring data-checked:border-foreground data-checked:bg-primary data-checked:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-indeterminate:border-foreground data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <MinusIcon data-slot="checkbox-mixed-mark" aria-hidden="true" />
            ) : (
              <CheckIcon data-slot="checkbox-checked-mark" aria-hidden="true" />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
