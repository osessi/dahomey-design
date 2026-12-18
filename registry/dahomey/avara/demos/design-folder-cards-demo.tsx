"use client";

/**
 * Design Folder Cards, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DesignFolderCards } from "../blocks/DesignFolderCards";

export default function DesignFolderCardsDemo({
  color = "primary",
}: {
  color?: string;
}) {
  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-xl p-4 sm:p-6 md:p-8">
        <DesignFolderCards color={color} />
      </div>
    </div>
  );
}
