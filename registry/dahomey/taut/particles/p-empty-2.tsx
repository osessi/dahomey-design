/**
 * p-empty-2, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FolderPlusIcon } from "lucide-react";
import { Button } from "../ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/empty";

export default function Particle() {
  return (
    <Empty>
      <EmptyMedia variant="vibrant">
        <FolderPlusIcon />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Create your first project to organize components, themes, and team
          releases.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>New project</Button>
        <Button variant="ghost">Import repository</Button>
      </EmptyContent>
    </Empty>
  );
}
