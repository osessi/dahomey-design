/**
 * Éditeur par blocs, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { defaultSlashCommandItems } from "../../block-editor/extensions";
import type { SlashCommandSuggestionItem } from "../../block-editor/extensions";
import { calloutSlashCommandItem } from "../../extensions/callout";
import { imagePlaceholderSlashCommandItem } from "../../extensions/image-placeholder";
import { getMarkdownSlashCommandItems } from "../../extensions/markdown";
import { tableSlashCommandItem } from "../../extensions/table";
import { toggleSlashCommandItem } from "../../extensions/toggle";

export const createSlashItems = (
  markdownFilename: string
): SlashCommandSuggestionItem[] => [
  ...defaultSlashCommandItems,
  imagePlaceholderSlashCommandItem,
  tableSlashCommandItem,
  calloutSlashCommandItem,
  toggleSlashCommandItem,
  ...getMarkdownSlashCommandItems(markdownFilename),
];
