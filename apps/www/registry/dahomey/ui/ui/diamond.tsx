import { cn } from "@/lib/utils";

/**
 * The Dahomey diamond: a 7 px square turned 45°, the mark of the signature pieces.
 * Filled with the theme's primary colour, or `outline` (background with a hairline).
 */
export function Diamond({ outline = false, size = 7, className }: { outline?: boolean; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-outline={outline ? "" : undefined}
      className={cn(
        "inline-block flex-none rotate-45",
        outline
          ? "bg-background shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_40%,transparent)]"
          : "bg-primary",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}
