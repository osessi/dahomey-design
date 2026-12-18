"use client";

/**
 * Tree view demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { TreeView, type TreeNode } from "@/registry/dahomey/hairline/tree-view";
import "./_sounds";

import { stub } from "../stub";

const router = stub();

export default function Demo() {
const [nodes, setNodes] = useState<TreeNode[]>([
  { id: "docs", parent: null, title: "Docs" },
  { id: "intro", parent: "docs", title: "Introduction" },
  { id: "readme", parent: null, title: "README.md", leaf: true },
]);
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TreeView nodes={nodes} onNodesChange={setNodes} defaultExpanded={["docs"]} onSelect={(n) => router.push(`/p/${n.id}`)} />
    </div>
  );
}
