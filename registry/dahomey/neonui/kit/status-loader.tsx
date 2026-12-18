/**
 * Status loader (Dahomey), from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export type StatusLoaderProps = Omit<ComponentProps<"div">, "children"> & {
  label?: string;
  size?: "sm" | "md" | "lg" | number;
  showLabel?: boolean;
  decorative?: boolean;
};

const SIZES = { sm: 16, md: 24, lg: 32 } as const;

/** A waiting state: lucide's spinner, with the label for assistive technology. */
export function StatusLoader({ label = "Loading", size = "md", showLabel = false, decorative = false, className, ...props }: StatusLoaderProps) {
  const px = typeof size === "number" ? size : SIZES[size];
  return (
    <div role={decorative ? undefined : "status"} aria-hidden={decorative || undefined} className={cn("inline-flex items-center gap-2 text-muted-foreground", className)} {...props}>
      <LoaderCircle className="animate-spin motion-reduce:animate-none" style={{ width: px, height: px }} aria-hidden="true" />
      {decorative ? null : <span className={showLabel ? "text-sm" : "sr-only"}>{label}</span>}
    </div>
  );
}
