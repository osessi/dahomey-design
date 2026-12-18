"use client";

/**
 * Split Panes demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileText, Folder, House, Settings } from "lucide-react";
import { SplitPane, SplitPanes } from "@/registry/dahomey/uibrik/split-panes/split-panes";

const NAV = [
  { icon: House, label: "Home" },
  { icon: Folder, label: "Projects" },
  { icon: FileText, label: "Documents" },
  { icon: Settings, label: "Settings" },
];

function Nav({ compact }: { compact: boolean }) {
  return (
    <nav className="flex flex-col gap-1 p-2">
      {NAV.map(({ icon: Icon, label }) => (
        <span key={label} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground">
          <Icon size={16} className="shrink-0" />
          {!compact && <span className="truncate">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

// The page's usage example: a navigation pane that collapses to a rail, and the content beside it.
export default function Preview() {
  return (
    <div className="h-72 w-full max-w-xl overflow-hidden rounded-xl bg-surface-1">
      <SplitPanes autoCollapse grip step={16} direction="horizontal">
        <SplitPane id="nav" defaultSize={208} minSize={168} collapsible collapsedSize={60}>
          {({ collapsed }) => <Nav compact={collapsed} />}
        </SplitPane>
        <SplitPane id="main">
          <div className="p-4 text-sm text-muted-foreground">Content</div>
        </SplitPane>
      </SplitPanes>
    </div>
  );
}
