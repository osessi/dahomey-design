"use client";

/**
 * Expanding button group demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExpandingButtonGroup } from "@/registry/dahomey/hairline/expanding-button-group";
import { Download, Link2, Trash2 } from "lucide-react";
import "./_sounds";

import { stub } from "../stub";

const remove = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ExpandingButtonGroup
  items={[
    { id: "download", label: "Download", icon: <Download size={14} />, confirmLabel: "Saved" },
    { id: "link", label: "Copy link", icon: <Link2 size={14} />, confirmLabel: "Copied" },
    { id: "delete", label: "Delete", icon: <Trash2 size={14} />, tone: "danger", confirm: "Delete?", onClick: remove },
  ]}
/>
    </div>
  );
}
