"use client";

/**
 * Éditeur par blocs, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BlockEditor } from "../../block-editor/block-editor";
import { SlashCommand, getSlashCommandSuggestion } from "../../block-editor/extensions";
import { Callout } from "../../extensions/callout";
import { CodeBlock } from "../../extensions/code-block";
import {
  ImagePlaceholder,
  ResizableImage,
} from "../../extensions/image-placeholder";
import { Markdown } from "../../extensions/markdown";
import { Mention } from "../../extensions/mention";
import type { MentionItem } from "../../extensions/mention";
import { PasteCleanup } from "../../extensions/paste-cleanup";
import { Table } from "../../extensions/table";
import { TableHoverOverlay } from "../../extensions/table/table-hover-overlay";
import { Toggle } from "../../extensions/toggle";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Link } from "@tiptap/extension-link";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { useEditor } from "@tiptap/react";
import type { Content, JSONContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

import { createSlashItems } from "./slash-items";

import "../../block-editor/style.css";
import "../../extensions/callout/style.css";
import "../../extensions/code-block/style.css";
import "../../extensions/image-placeholder/style.css";
import "../../extensions/mention/style.css";
import "../../extensions/table/style.css";
import "../../extensions/toggle/style.css";

export interface FullBlockEditorProps {
  className?: string;
  content?: Content;
  markdownFilename?: string;
  onChange?: (content: JSONContent) => void;
  placeholder?: string;
  searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
}

const FullBlockEditorInner = ({
  className,
  content,
  markdownFilename = "document.md",
  onChange,
  placeholder = "Type / for commands...",
  searchUsers = () => [],
}: FullBlockEditorProps) => {
  const editor = useEditor({
    editorProps: { attributes: { "aria-label": "Document" } },
    content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: false,
        underline: false,
      }),
      Placeholder.configure({ placeholder }),
      Underline,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CodeBlock,
      Callout,
      Toggle,
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(
          createSlashItems(markdownFilename)
        ),
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: true }),
      ResizableImage,
      ImagePlaceholder,
      Markdown.configure({ pasteMarkdown: true }),
      PasteCleanup,
      Mention.configure({
        debounce: 0,
        heading: "People",
        items: searchUsers,
      }),
      Link.configure({
        autolink: true,
        defaultProtocol: "https",
        openOnClick: true,
        protocols: ["http", "https"],
      }),
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
    shouldRerenderOnTransaction: false,
  });

  return (
    <div className={cn("relative", className)}>
      <BlockEditor editor={editor} className="px-2" />
      <TableHoverOverlay editor={editor} />
    </div>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const FullBlockEditor = (props: FullBlockEditorProps) => (
  <Suspense fallback={null}>
    <FullBlockEditorInner {...props} />
  </Suspense>
);
