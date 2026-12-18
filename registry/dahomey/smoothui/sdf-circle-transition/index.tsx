"use client";

/**
 * Sdf Circle Transition, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";
import SdfBlobTransition from "../sdf-blob-transition";

export interface SdfCircleTransitionProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  onRest?: () => void;
  transitionKey: string | number;
}

const SdfCircleTransition = ({
  children,
  className,
  duration = 1120,
  onRest,
  transitionKey,
}: SdfCircleTransitionProps) => (
  <SdfBlobTransition
    className={className}
    duration={duration}
    onRest={onRest}
    transitionKey={transitionKey}
    variant="circle"
  >
    {children}
  </SdfBlobTransition>
);

export default SdfCircleTransition;
