"use client";

/**
 * Flowchart, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from "react";

interface FlowchartContextType {
  activePath: string | null;
  setActivePath: (pathId: string | null) => void;
  color: string;
}

export const FlowchartContext = createContext<FlowchartContextType | null>(null);

export function useFlowchart() {
  const context = useContext(FlowchartContext);
  if (!context) {
    throw new Error(
      "Flowchart sub-components must be used within a Flowchart root.",
    );
  }
  return context;
}
