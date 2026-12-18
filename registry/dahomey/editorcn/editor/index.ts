/**
 * Éditeur riche (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export { RichTextEditor } from "./rich-text-editor";
export { useRichTextEditorContext } from "./core/context";
export { BubbleMenu } from "./bubble-menu";
export type { RichTextEditorProps } from "./core/types";
export type { RichTextEditorPreset, RichTextEditorVariant } from "./core/types";
export type { RichTextEditorFooterProps, WordCountInfo } from "./core/types";
export type { RichTextEditorLabels } from "./core/labels";
export { DEFAULT_LABELS } from "./core/labels";
export type { RichTextEditorIcons } from "./icons/icon-types";
export { DEFAULT_ICONS } from "./icons/icons";
export { DEFAULT_LANGUAGE_ICONS } from "./icons/language-icons";
export { Link } from "./extensions";
export { TwitterEmbed } from "./controls/twitter-control";
export { YouTubeEmbed } from "./controls/youtube-control";
