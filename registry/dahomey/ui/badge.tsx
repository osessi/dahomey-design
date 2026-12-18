// Adapted from shadcn/ui (https://ui.shadcn.com), MIT License, Copyright (c) 2023 shadcn.
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
// The silver variant's hairline (class `dahomey-silver`).
import "@/registry/dahomey/lib/silver.css";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-sm px-2 text-[11px] leading-none font-semibold whitespace-nowrap transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]",
        secondary: "bg-[var(--surface-3,var(--accent))] text-foreground [a]:hover:bg-[color-mix(in_oklab,var(--surface-3,var(--accent)),var(--foreground)_6%)]",
        /** A tint of the primary colour; the text is mixed toward the foreground so it stays readable. */
        tonal:
          "bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] text-[color-mix(in_oklab,var(--primary)_65%,var(--foreground))] [a]:hover:bg-[color-mix(in_oklab,var(--primary)_24%,transparent)]",
        /** The one bordered variant: an inset hairline, for badges that sit on busy surfaces. */
        outline: "text-foreground ring-1 ring-border ring-inset [a]:hover:bg-[var(--surface-2,var(--muted))]",
        destructive:
          "bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-[color-mix(in_oklab,var(--destructive)_65%,var(--foreground))] [a]:hover:bg-[color-mix(in_oklab,var(--destructive)_24%,transparent)]",
        ghost: "text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground",
        /** Silver hairline whose highlight turns: the shared `dahomey-silver` utility (lib/silver.css). */
        silver: "dahomey-silver bg-[var(--surface-2,var(--muted))] text-foreground",
        link: "text-[color-mix(in_oklab,var(--primary)_65%,var(--foreground))] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">({ className: cn(badgeVariants({ variant }), className) }, props),
    render,
    state: { slot: "badge", variant },
  });
}

export { Badge, badgeVariants };
