"use client";

/**
 * État vide demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Search as MagnifyingGlassIcon } from "lucide-react";
import { ButtonLink } from "@/registry/dahomey/vipui/ui/button-link";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "@/registry/dahomey/vipui/ui/empty-state";

function EmptyStateDemo() {
  return (
    <EmptyState className="w-full max-w-md">
      <EmptyStateIcon>
        <MagnifyingGlassIcon size="1em" aria-hidden="true" />
      </EmptyStateIcon>
      <EmptyStateTitle>No saved components</EmptyStateTitle>
      <EmptyStateDescription>
        Browse the catalog to find a component to use in your app.
      </EmptyStateDescription>
      <EmptyStateActions>
        <ButtonLink href="/components">Browse components</ButtonLink>
      </EmptyStateActions>
    </EmptyState>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">État vide</h2>
      <EmptyStateDemo />
    </>
  );
}
