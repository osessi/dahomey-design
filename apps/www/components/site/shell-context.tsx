"use client";

import { createContext, useContext, type RefObject } from "react";

export type ShellState = {
  /** Mobile drawer. */
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  /** Desktop sidebar folded away. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  openSearch: () => void;
  /** Opens the « Demande à Ifa » panel. */
  openIfa: () => void;
  /** The top bar's menu button: focus returns to it when the drawer closes. */
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

export const ShellContext = createContext<ShellState | null>(null);

export function useShell(): ShellState {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell must be used inside <DocsShell>");
  return value;
}
