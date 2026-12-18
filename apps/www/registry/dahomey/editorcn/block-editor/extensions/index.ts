/**
 * Éditeur par blocs (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export { SlashCommand, slashCommandPluginKey } from "./slash-command";
export {
  getSlashCommandSuggestion,
  defaultSlashCommandItems,
} from "./slash-command/suggestion";
export type {
  SlashCommandSuggestionItem,
  SlashCommandOptions,
  OnCommandSelect,
} from "./slash-command";
export { default as SuggestionList } from "./slash-command/suggestion-list";
export type {
  SuggestionListHandle,
  SuggestionListProps,
} from "./slash-command/suggestion-list";
