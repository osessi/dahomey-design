"use client";

/**
 * Avara UI, blocks/dialog-context.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React, { createContext, useContext } from "react";

const COLOR_HEX_MAP: Record<string, string> = {
  indigo: "var(--primary)",
  rose: "var(--destructive)",
  emerald: "var(--brand-3)",
  zinc: "#71717a",
  amber: "var(--primary)",
  blue: "var(--primary)",
};

export const getThemeStyles = (color?: string) => {
  if (!color || color === "default" || color === "primary") {
    return { style: {} };
  }

  const resolvedColor =
    COLOR_HEX_MAP[color] || (color.startsWith("#") ? color : undefined);

  if (resolvedColor) {
    return {
      style: {
        "--primary": resolvedColor,
      } as React.CSSProperties,
    };
  }

  return { style: {} };
};

interface DialogContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  color?: string;
  style?: React.CSSProperties;
}

export const DialogContext = createContext<DialogContextType | undefined>(undefined);

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context)
    throw new Error("Dialog components must be used within a <Dialog> root.");
  return context;
}
