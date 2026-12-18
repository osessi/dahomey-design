"use client";

/**
 * Visite guidée demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Plus as PlusIcon } from "lucide-react";
import { Avatar } from "@/registry/dahomey/vipui/ui/avatar";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { SearchField } from "@/registry/dahomey/vipui/ui/search-field";
import { Tour, type TourStep, TourTarget, useTour } from "@/registry/dahomey/vipui/ui/tour";

const steps: TourStep[] = [
  {
    id: "search",
    title: "Find any project",
    description: "Search by name, client, or tag. Results appear as you type.",
  },
  {
    id: "new",
    title: "Start a project",
    description: "Create the project and invite the team in the same step.",
  },
  {
    id: "account",
    title: "Your account",
    description: "Switch workspaces, set a status, or open billing.",
    placement: "bottom end",
  },
];

function TourDemo() {
  return (
    <Tour steps={steps}>
      <div className="grid w-full max-w-md gap-3">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
          <TourTarget id="search">
            <SearchField
              size="sm"
              aria-label="Search projects"
              placeholder="Search projects"
              className="min-w-0 flex-1"
            />
          </TourTarget>
          <TourTarget id="new">
            <Button size="sm">
              <PlusIcon size="1em" data-icon="inline-start" aria-hidden="true" />
              New project
            </Button>
          </TourTarget>
          <TourTarget id="account">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label="Account menu for MC"
            >
              <Avatar name="Maya Chen" size="xs" />
            </Button>
          </TourTarget>
        </div>
        <TourLauncher />
      </div>
    </Tour>
  );
}

function TourLauncher() {
  const tour = useTour();
  return (
    <Button
      variant="outline"
      className="justify-self-start"
      onPress={() => tour.start()}
    >
      Start tour
    </Button>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Visite guidée</h2>
      <TourDemo />
    </>
  );
}
