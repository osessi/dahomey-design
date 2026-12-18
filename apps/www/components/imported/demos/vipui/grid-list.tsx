"use client";

/**
 * Liste à cartes sélectionnables demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GridList, GridListItem } from "@/registry/dahomey/vipui/ui/grid-list";

function GridListDemo() {
  return (
    <GridList
      aria-label="Project files"
      selectionMode="single"
      className="w-full max-w-sm"
    >
      <GridListItem id="brief" textValue="Project brief">
        Project brief{" "}
        <span className="ms-auto shrink-0 text-xs text-muted-foreground">
          PDF
        </span>
      </GridListItem>
      <GridListItem id="assets" textValue="Brand assets">
        Brand assets{" "}
        <span className="ms-auto shrink-0 text-xs text-muted-foreground">
          Folder
        </span>
      </GridListItem>
      <GridListItem id="notes" textValue="Meeting notes">
        Meeting notes{" "}
        <span className="ms-auto shrink-0 text-xs text-muted-foreground">
          Text
        </span>
      </GridListItem>
    </GridList>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Liste à cartes sélectionnables</h2>
      <GridListDemo />
    </>
  );
}
