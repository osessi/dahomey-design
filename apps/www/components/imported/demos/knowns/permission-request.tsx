"use client";

/**
 * Permission request demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PermissionRequest } from "@/registry/dahomey/knowns/autonomy/permission-request";

export default function Demo() {
  return (
    <div className="w-[560px]">
      <PermissionRequest
        agent={{ name: "Développeur" }}
        tool={{ name: "Terminal" }}
        command="pnpm install --frozen-lockfile"
        cwd="~/dahomey/boutique"
        reason="Pourquoi : le fichier de verrouillage a changé après votre modification."
        risk="medium"
        pattern="pnpm install"
        impact={{ kind: "diff", file: "package.json", lines: [{ type: "del", text: '"motion": "^12.0.0",' }, { type: "add", text: '"motion": "^14.14.0",' }] }}
        cost={{ spentCents: 51, budgetCents: 100 }}
        onDecide={() => {}}
      />
    </div>
  );
}
