"use client";

/**
 * Éditeur de texte complet, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Link,
  RichTextEditor,
  TwitterEmbed,
  YouTubeEmbed,
} from "../../editor";
import type { RichTextEditorVariant } from "../../editor";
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
import { CharacterCount } from "@tiptap/extension-character-count";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { useEditor } from "@tiptap/react";
import type { Content, JSONContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

import { FullEditorToolbar } from "./toolbar";

import "../../editor/style.css";
import "../../extensions/callout/style.css";
import "../../extensions/code-block/style.css";
import "../../extensions/image-placeholder/style.css";
import "../../extensions/mention/style.css";
import "../../extensions/table/style.css";

export interface FullEditorProps {
  className?: string;
  content?: Content;
  markdownFilename?: string;
  onChange?: (content: JSONContent) => void;
  placeholder?: string;
  searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
  variant?: RichTextEditorVariant;
}

const FullEditorInner = ({
  className,
  content,
  markdownFilename = "document.md",
  onChange,
  placeholder = "Start typing...",
  searchUsers = () => [],
  variant = "default",
}: FullEditorProps) => {
  const editor = useEditor({
    editorProps: { attributes: { "aria-label": "Document" } },
    content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: false,
        underline: false,
      }),
      Link,
      Underline,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TwitterEmbed,
      YouTubeEmbed,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      CodeBlock,
      Callout,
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
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
    shouldRerenderOnTransaction: false,
  });

  return (
    <div className={cn("relative", className)}>
      <RichTextEditor editor={editor} variant={variant}>
        <FullEditorToolbar
          editor={editor}
          markdownFilename={markdownFilename}
        />
        <RichTextEditor.BubbleMenu editor={editor} />
        <RichTextEditor.Content className="px-2" />
        <RichTextEditor.Footer showWordCount />
      </RichTextEditor>
      <TableHoverOverlay editor={editor} />
    </div>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const FullEditor = (props: FullEditorProps) => (
  <Suspense fallback={null}>
    <FullEditorInner {...props} />
  </Suspense>
);
