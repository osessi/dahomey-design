"use client";

/**
 * Docs site demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DocsSiteTemplate } from "@/registry/dahomey/knowns/blocks/templates/docs-site";

export default function Demo() {
  return (
    <div className="h-[800px] w-[1280px] overflow-auto">
      <DocsSiteTemplate />
    </div>
  );
}
