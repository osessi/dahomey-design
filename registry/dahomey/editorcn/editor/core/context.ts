/**
 * Éditeur riche (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Editor } from "@tiptap/react";
import { createContext, useContext } from "react";

import type { RichTextEditorIcons } from "../icons/icon-types";
import type { TooltipHandle } from "../primitives/tooltip";
import type { RichTextEditorLabels } from "./labels";
import type { RichTextEditorPreset, RichTextEditorVariant } from "./types";

interface RichTextEditorContextValue {
  editor: Editor | null;
  labels: RichTextEditorLabels;
  icons: RichTextEditorIcons;
  variant: RichTextEditorVariant;
  preset: RichTextEditorPreset;
  editable: boolean;
  tooltip: TooltipHandle;
}

export const RichTextEditorContext =
  createContext<RichTextEditorContextValue | null>(null);

export const useRichTextEditorContext = (): RichTextEditorContextValue => {
  const context = useContext(RichTextEditorContext);
  if (!context) {
    throw new Error(
      "useRichTextEditorContext must be used within RichTextEditor"
    );
  }
  return context;
};
