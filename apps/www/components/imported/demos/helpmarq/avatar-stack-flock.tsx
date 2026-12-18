"use client";

/**
 * Avatar Stack Flock demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FlockStack, type FlockMember } from "@/registry/dahomey/helpmarq/avatar-stack-flock";

const TEAM: FlockMember[] = [
  { name: "Mara Chen" },
  { name: "Jonas Weber" },
  { name: "Aiko Tanaka" },
  { name: "Sam Okafor" },
  { name: "Lena Fischer" },
  { name: "Ravi Patel" },
  { name: "Nora Lindqvist" },
];

export default function FlockStackDemo() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div
        aria-hidden
        className="absolute inset-0 [background-image:radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:24px_24px]"
      />
      <div className="relative w-full max-w-sm">
        <p className="mb-4 text-center font-mono text-xs text-muted-foreground">
          ns-ui / avatar-stack-flock
        </p>
        <div className="rounded-md border border-border bg-surface-1 p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                On this project
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                10 people shipped to production this week.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              active
            </span>
          </div>

          <FlockStack members={TEAM} overflow={3} className="mt-5 h-[120px]" />
          <p className="mt-2 font-mono text-[10px] text-muted-foreground">
            hover the flock: it lines up for the group photo
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">3 invites pending</p>
            <button
              type="button"
              className="rounded-sm border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:border-foreground/20 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Invite
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
