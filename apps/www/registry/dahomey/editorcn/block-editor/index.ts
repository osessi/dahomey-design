/**
 * Éditeur par blocs (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export { BlockEditor } from "./block-editor";
export { useBlockEditorContext } from "./core/context";
export { BubbleMenu } from "./bubble-menu";
export { BottomBar } from "./bottom-bar";
export type { BottomBarProps } from "./bottom-bar";
export {
  SlashCommand,
  getSlashCommandSuggestion,
  defaultSlashCommandItems,
} from "./extensions";
export type { SlashCommandSuggestionItem, OnCommandSelect } from "./extensions";
export type {
  BlockEditorLabels,
  BlockEditorPreset,
  BlockEditorProps,
} from "./core/types";
export { DEFAULT_BLOCK_EDITOR_LABELS } from "./core/labels";
export type { BlockEditorIcons } from "./icons/icon-types";
export { DEFAULT_ICONS } from "./icons/icons";
export { DEFAULT_LANGUAGE_ICONS } from "./icons/language-icons";
