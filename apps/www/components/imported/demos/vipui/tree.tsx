"use client";

/**
 * Arborescence demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileText as FileMdIcon } from "lucide-react";
import { Tree, TreeItem } from "@/registry/dahomey/vipui/ui/tree";

function TreeDemo() {
  return (
    <div className="w-full max-w-sm">
      <Tree
        aria-label="Project files"
        selectionMode="single"
        defaultExpandedKeys={["design"]}
        defaultSelectedKeys={["readme"]}
      >
        <TreeItem id="design" title="Design">
          <TreeItem id="wireframes" title="Wireframes.fig" />
          <TreeItem id="palette" title="Palette.pdf" />
        </TreeItem>
        <TreeItem id="notes" title="Notes">
          <TreeItem id="brief" title="Project brief.md" />
          <TreeItem id="feedback" title="Feedback.md" />
        </TreeItem>
        <TreeItem
          id="readme"
          title="README.md"
          icon={<FileMdIcon size={16} />}
          content={
            <span className="flex min-w-0 items-center justify-between gap-2">
              <span className="truncate">README.md</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                12 KB
              </span>
            </span>
          }
        />
      </Tree>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Arborescence</h2>
      <TreeDemo />
    </>
  );
}
