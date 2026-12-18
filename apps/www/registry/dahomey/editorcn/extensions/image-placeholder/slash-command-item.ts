/**
 * Image Placeholder, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const imagePlaceholderSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    editor.chain().focus().deleteRange(range).insertImagePlaceholder().run();
  },
  description: "Upload or embed an image.",
  id: "image",
  keywords: ["image", "img", "picture", "photo"],
  title: "Image",
};
