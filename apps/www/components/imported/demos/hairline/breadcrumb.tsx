"use client";

/**
 * Breadcrumb demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Breadcrumb } from "@/registry/dahomey/hairline/breadcrumb";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Breadcrumb items={[{ label: "Projects", href: "/projects" }, { label: "Northwind", href: "/projects/northwind" }, { label: "Assets" }]} />
    </div>
  );
}
