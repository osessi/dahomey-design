/*
 * Based on the Switch component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

type SwitchProps = SwitchPrimitive.Root.Props & {
  /** md: 36×20, sm: 28×16. `default` is the shadcn name for md. */
  size?: "sm" | "md" | "default";
};

/** On/off toggle: Space or Enter switches it, the thumb slides with an eased curve. */
function Switch({ className, size = "md", ...props }: SwitchProps) {
  const sm = size === "sm";
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={sm ? "sm" : "md"}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-input p-0.5 outline-none transition-colors duration-200 after:absolute after:-inset-x-2 after:-inset-y-2 hover:data-unchecked:bg-[color-mix(in_srgb,var(--input),var(--foreground)_10%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none",
        sm ? "h-4 w-7" : "h-5 w-9",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-foreground transition-[translate,background-color] duration-200 ease-[cubic-bezier(.6,0,.2,1)] data-checked:bg-primary-foreground motion-reduce:transition-none",
          sm ? "size-3 data-checked:translate-x-3" : "size-4 data-checked:translate-x-4",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
export type { SwitchProps };
