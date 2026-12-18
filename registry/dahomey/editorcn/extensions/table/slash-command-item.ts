/**
 * Table, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const tableSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    if (!editor.can().insertTableWithHeader()) {
      return;
    }
    editor.chain().focus().deleteRange(range).insertTableWithHeader().run();
  },
  description: "Insert a table.",
  id: "table",
  keywords: ["table", "grid"],
  title: "Table",
};
