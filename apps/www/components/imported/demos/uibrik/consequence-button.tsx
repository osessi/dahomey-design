"use client";

/**
 * Consequence Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight, CircleArrowUp, GitBranch } from "lucide-react";
import { ConsequenceButton } from "@/registry/dahomey/uibrik/consequence-button/consequence-button";

// The page's usage example, with the detail its controls set (branch and target).
export default function Preview() {
  return (
    <ConsequenceButton
      variant="primary"
      duration={0.35}
      delay={90}
      launch
      radius={12}
      icon={<CircleArrowUp />}
      detail={
        <>
          <GitBranch size={16} /> main <ArrowRight size={16} /> production
        </>
      }
    >
      Deploy
    </ConsequenceButton>
  );
}
