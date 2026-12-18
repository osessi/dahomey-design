"use client";

/**
 * Configuration d'un espace, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FolderOpen as FolderOpenIcon, House as HouseIcon, StickyNote as NoteBlankIcon, UsersRound as UsersThreeIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { Tour, type TourStep, TourTarget, useTour } from "../../ui/tour";

interface WorkspacePreviewProps {
  name: string;
  slug: string;
  color: string;
  invites: readonly string[];
  showTour?: boolean;
}

const previewSteps: TourStep[] = [
  {
    id: "workspace",
    title: "Your workspace",
    description:
      "Your team sees this name, color, and address in every invite.",
  },
  {
    id: "projects",
    title: "Start from a template",
    description: "Each template opens a project with the first steps ready.",
  },
  {
    id: "invites",
    title: "Invite the team",
    description:
      "Everyone you invited gets an email with the workspace address.",
  },
];

export function WorkspacePreview({
  name,
  slug,
  color,
  invites,
  showTour = false,
}: WorkspacePreviewProps) {
  const initial = name.trim().charAt(0).toLocaleUpperCase() || "F";
  const shown = invites.slice(0, 3);

  return (
    <Tour steps={previewSteps}>
      <div className="grid gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Preview
        </p>
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-border ring-1 ring-border/70">
          <div className="flex items-center gap-2 border-b border-border/70 bg-muted/60 px-3 py-2">
            <span aria-hidden="true" className="flex gap-1.5">
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-border" />
            </span>
            <span className="mx-auto min-w-0 truncate rounded-md bg-background px-2.5 py-1 font-mono text-[10px] text-muted-foreground ring-1 ring-border/60">
              fieldnote.app/{slug || "your-workspace"}
            </span>
          </div>
          <div className="grid gap-3 p-3.5">
            <TourTarget id="workspace">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white"
                  style={{ backgroundColor: color }}
                >
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold tracking-[-0.02em]">
                    {name.trim() || "Your workspace"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    1 member
                    {invites.length > 0 ? ` · ${invites.length} invited` : ""}
                  </p>
                </div>
              </div>
            </TourTarget>
            <nav aria-label="Preview navigation" className="grid gap-0.5">
              <span
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-white"
                style={{ backgroundColor: color }}
              >
                <HouseIcon size={14} aria-hidden="true" />
                Home
              </span>
              <span className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground">
                <FolderOpenIcon size={14} aria-hidden="true" />
                Projects
              </span>
              <span className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground">
                <NoteBlankIcon size={14} aria-hidden="true" />
                Notes
              </span>
            </nav>
            <TourTarget id="projects">
              <div className="grid gap-2 border-t border-border/70 pt-2.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Suggested projects
                </p>
                <div className="grid gap-1.5">
                  <PreviewProject name="Customer interviews" meta="Template" />
                  <PreviewProject name="Onboarding study" meta="Template" />
                </div>
              </div>
            </TourTarget>
            <TourTarget id="invites">
              <div className="flex items-center gap-2 border-t border-border/70 pt-2.5">
                <UsersThreeIcon
                  size={14}
                  className="shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                {shown.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No invites yet
                  </p>
                ) : (
                  <div className="flex min-w-0 items-center gap-1.5">
                    {shown.map((email) => (
                      <span
                        key={email}
                        title={email}
                        className="grid size-6 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground ring-1 ring-background"
                      >
                        {email.charAt(0).toLocaleUpperCase()}
                      </span>
                    ))}
                    {invites.length > shown.length && (
                      <span className="text-xs text-muted-foreground">
                        +{invites.length - shown.length}
                      </span>
                    )}
                    <span className="ms-1 truncate text-xs text-muted-foreground">
                      invited
                    </span>
                  </div>
                )}
              </div>
            </TourTarget>
          </div>
        </div>
        {showTour && <PreviewTourLauncher />}
      </div>
    </Tour>
  );
}

function PreviewTourLauncher() {
  const tour = useTour();
  return (
    <Button
      variant="outline"
      className="justify-self-start"
      onPress={() => tour.start()}
    >
      Take a tour
    </Button>
  );
}

function PreviewProject({ name, meta }: { name: string; meta: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 px-2 py-1.5">
      <span className="truncate text-xs font-medium">{name}</span>
      <span className="shrink-0 text-[10px] text-muted-foreground">{meta}</span>
    </div>
  );
}
