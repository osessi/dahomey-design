/**
 * Page de notes, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { JSONContent } from "@tiptap/core";

export interface Note {
  content: JSONContent;
  title: string;
}

export interface NotePageProps {
  className?: string;
  initialContent?: JSONContent;
  initialTitle?: string;
  onChange?: (note: Note) => void;
  placeholder?: string;
  titlePlaceholder?: string;
}
