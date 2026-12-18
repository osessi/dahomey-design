"use client";

/**
 * beUI, agents/loading-states/thinking-shimmer.tsx, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";
import { TextShimmer } from "../../motion/text-shimmer";
import { useMessages } from "../../lib/i18n";
import { cn } from "@/lib/utils";
import { type LoadingStatesMessages, loadingStatesMessages } from "./messages";

export interface ThinkingShimmerProps {
  /** Loading message shown to the user. */
  children?: ReactNode;
  /** Seconds taken for one shimmer pass. */
  duration?: number;
  /** Override any built-in string. */
  labels?: Partial<LoadingStatesMessages>;
  /** Classes merged onto the shimmering text. */
  className?: string;
}

export function ThinkingShimmer({
  children,
  duration = 1.8,
  labels,
  className,
}: ThinkingShimmerProps) {
  const t = useMessages("loadingStates", loadingStatesMessages, labels);

  return (
    <TextShimmer
      as="span"
      duration={duration}
      className={cn("font-medium", className)}
    >
      {children ?? t("thinking")}
    </TextShimmer>
  );
}
