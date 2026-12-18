/**
 * Éditeur riche (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import TipTapLink from "@tiptap/extension-link";

export const Link = TipTapLink.extend({
  addKeyboardShortcuts() {
    return {
      "Mod-k": () => {
        window.dispatchEvent(new Event("edit-link"));
        return true;
      },
    };
  },
}).configure({ openOnClick: false });
