"use client";

/**
 * Inbox, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AppInbox } from "../../blocks/app-inbox";
import { AppBlockFrame } from "../demo-shell";

export default function AppInboxDemo() {
  return (
    <AppBlockFrame
      slug="app-inbox"
      description="A three-pane mail client: folders and labels, a searchable thread list with multi-select and bulk actions, and a reader with folded older messages and an inline reply. Archive and delete offer undo. It is fully keyboard-driven (J and K to move, E to archive, S to star, ? for the rest), and on narrow containers the panes collapse to a list that opens into the reader."
      usageCode={`import { AppInbox, type InboxThread } from "../../blocks/app-inbox";

const threads: InboxThread[] = [
  {
    id: "t1",
    subject: "Revenue chart feedback",
    folder: "inbox",
    labels: ["design"],
    unread: true,
    messages: [
      {
        id: "m1",
        from: { name: "Amina Sanni", email: "maren@fieldnote.studio" },
        date: "2026-10-08T09:12:00Z",
        body: "Four of five people read the dashed line as a forecast.",
      },
    ],
  },
];

export function Mail() {
  return (
    <div className="h-dvh">
      <AppInbox
        threads={threads}
        labels={[{ id: "design", name: "Design", color: "var(--primary)" }]}
        me={{ name: "Aïcha Bello", email: "rhea@halcyon.app" }}
        onReply={(threadId, body) => fetch(\`/api/threads/\${threadId}/reply\`, { method: "POST", body })}
        onThreadChange={(thread) => fetch(\`/api/threads/\${thread.id}\`, { method: "PATCH", body: JSON.stringify(thread) })}
      />
    </div>
  );
}`}
    >
      {({ isPreview, theme }) => <AppInbox theme={theme} disableAnimation={isPreview} />}
    </AppBlockFrame>
  );
}
