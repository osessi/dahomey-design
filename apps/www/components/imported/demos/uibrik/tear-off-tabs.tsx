"use client";

/**
 * Tear-off Tabs demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileText, House, ListChecks, Mail } from "lucide-react";
import { TearOffTabs } from "@/registry/dahomey/uibrik/tear-off-tabs/tear-off-tabs";

/** A page of rows, as in the page's usage example. */
function Page({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="flex flex-col gap-1 p-4">
      <p className="mb-2 text-sm font-medium text-foreground">{title}</p>
      {rows.map(([a, b]) => (
        <div key={a} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm">
          <span className="text-foreground">{a}</span>
          <span className="text-muted-foreground">{b}</span>
        </div>
      ))}
    </div>
  );
}

const tabs = [
  { id: "notes", title: "Notes", icon: <FileText fill="currentColor" />, content: <Page title="Notes" rows={[["Launch plan", "Edited 2m ago"], ["Hiring loop", "Yesterday"], ["Q1 goals", "Mon"], ["Pricing ideas", "Nov 28"]]} /> },
  { id: "tasks", title: "Tasks", icon: <ListChecks />, content: <Page title="Tasks" rows={[["Ship onboarding flow", "Today"], ["Review billing copy", "Tomorrow"], ["Fix Safari tooltip", "Done"], ["Plan retro", "Fri"]]} /> },
  { id: "inbox", title: "Inbox", icon: <Mail fill="currentColor" />, content: <Page title="Inbox" rows={[["Koffi Mensah", "9:41"], ["Aïcha Bello", "8:12"], ["Atlantique Fret", "Yesterday"], ["Lagune Studio", "Mon"]]} /> },
  { id: "home", title: "Home", icon: <House fill="currentColor" />, content: <Page title="Home" rows={[["Recent", "4 files"], ["Shared", "12 files"], ["Starred", "3 files"], ["Trash", "Empty"]]} /> },
];

// The page's usage example: pull a tab down to tear it into its own window.
export default function Preview() {
  return <TearOffTabs height={360} threshold={36} tabs={tabs} windowSize={{ width: 300, height: 210 }} />;
}
