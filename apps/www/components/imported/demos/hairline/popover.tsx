"use client";

/**
 * Popover demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Popover } from "@/registry/dahomey/hairline/popover";
import "./_sounds";

import { stub } from "../stub";

const save = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Popover label="Rename" trigger={<button>Rename</button>}>
  {({ close }) => <form onSubmit={(e) => { e.preventDefault(); save(); close(); }}>…</form>}
</Popover>
    </div>
  );
}
