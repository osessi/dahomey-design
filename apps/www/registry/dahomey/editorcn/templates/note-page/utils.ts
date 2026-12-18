/**
 * Page de notes, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { defaultSlashCommandItems } from "../../block-editor/extensions";
import type { SlashCommandSuggestionItem } from "../../block-editor/extensions";
import { Toggle, toggleSlashCommandItem } from "../../extensions/toggle";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { StarterKit } from "@tiptap/starter-kit";

export const SLASH_ITEMS: SlashCommandSuggestionItem[] = [
  ...defaultSlashCommandItems,
  toggleSlashCommandItem,
];

// Server-safe: pass these to the Static Renderer or generateHTML().
export const NOTE_EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false },
  }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Toggle,
];

export const countWords = (text: string) =>
  text.split(/\s+/).filter(Boolean).length;
