/**
 * Default Empty, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpRightIcon, FolderKanbanIcon } from "lucide-react";

import { Button } from "@/components/dahomey/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../primitives/empty";

export default function EmptyDefaultDemo() {
  return (
    <Empty className="max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderKanbanIcon />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Projects keep your tasks, files and conversations in one place.
          Create your first one or import an existing board.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex gap-2">
          <Button>Create project</Button>
          <Button variant="outline">Import</Button>
        </div>
        <Button
          className="text-muted-foreground"
          nativeButton={false}
          render={<a href="#learn-more" />}
          size="sm"
          variant="link"
        >
          Learn more
          <ArrowUpRightIcon data-icon="inline-end" />
        </Button>
      </EmptyContent>
    </Empty>
  );
}
