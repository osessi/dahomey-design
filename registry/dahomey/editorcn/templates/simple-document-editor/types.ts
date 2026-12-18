/**
 * Éditeur de document, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Content, JSONContent } from "@tiptap/core";

export interface DocumentCollaborator {
  name: string;
  src?: string;
}

export interface SimpleDocumentEditorProps {
  className?: string;
  collaborators?: DocumentCollaborator[];
  initialContent?: Content;
  initialTitle?: string;
  onChange?: (content: JSONContent) => void;
  onShare?: () => void;
  onTitleChange?: (title: string) => void;
  path?: string[];
}
