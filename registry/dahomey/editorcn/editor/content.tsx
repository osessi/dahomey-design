/**
 * Éditeur riche (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EditorContent } from "@tiptap/react";

import { useRichTextEditorContext } from "./core/context";
import type { RichTextEditorContentProps } from "./core/types";
import { cn } from "./ui/utils";

export const Content = ({
  children,
  className,
}: RichTextEditorContentProps) => {
  const { editor, preset, variant } = useRichTextEditorContext();

  return (
    <div className="relative">
      <EditorContent
        editor={editor}
        className={cn(
          "rte-content editorcn-content w-full",
          variant === "default" && "rounded-lg border border-(--rte-hairline) bg-[var(--card,var(--background))]",
          className
        )}
        data-preset={preset}
        spellCheck={false}
      />
      {children}
    </div>
  );
};
