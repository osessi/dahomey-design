"use client";

/**
 * Design Components Folder, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DesignComponentsFolder } from "../blocks/DesignComponentsFolder";

export default function DesignComponentsFolderDemo({
  color = "primary",
}: {
  color?: string;
}) {
  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-xl p-4 sm:p-6 md:p-8">
        <DesignComponentsFolder color={color} disableLinks={true} />
      </div>
    </div>
  );
}
