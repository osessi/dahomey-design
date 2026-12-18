"use client";

/**
 * Tableau de bord boutique, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartLine as ChartLineUpIcon, Download as DownloadSimpleIcon, Search as MagnifyingGlassIcon, Package as PackageIcon, Plus as PlusIcon, Receipt as ReceiptIcon, Tag as TagIcon, Users as UsersIcon } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "../../ui/button";
import {
  CommandPalette,
  CommandPaletteItem,
  CommandPaletteSection,
} from "../../ui/command-palette";
import { Kbd, KbdGroup } from "../../ui/kbd-code";

const subscribe = () => () => {};

export function SearchCommand({ onExport }: { onExport: () => void }) {
  const [isOpen, setOpen] = useState(false);
  const isMac = useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );

  return (
    <>
      <Button
        variant="outline"
        onPress={() => setOpen(true)}
        aria-keyshortcuts="Control+K Meta+K"
        className="hidden w-full max-w-xs justify-start gap-2 px-3 font-normal text-muted-foreground shadow-none sm:inline-flex"
      >
        <MagnifyingGlassIcon
          data-icon="inline-start"
          size={16}
          aria-hidden="true"
        />
        <span className="flex-1 text-start">Search</span>
        <KbdGroup aria-hidden="true">
          <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <Button
        variant="ghost"
        iconOnly
        aria-label="Search"
        onPress={() => setOpen(true)}
        className="sm:hidden"
      >
        <MagnifyingGlassIcon size={19} aria-hidden="true" />
      </Button>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setOpen}
        title="Search"
        placeholder="Search pages and actions"
        emptyMessage="No results."
      >
        <CommandPaletteSection title="Pages">
          <CommandPaletteItem textValue="Orders" href="#">
            <ReceiptIcon size="1em" aria-hidden="true" />
            Orders
          </CommandPaletteItem>
          <CommandPaletteItem textValue="Customers" href="#">
            <UsersIcon size="1em" aria-hidden="true" />
            Customers
          </CommandPaletteItem>
          <CommandPaletteItem textValue="Products" href="#">
            <PackageIcon size="1em" aria-hidden="true" />
            Products
          </CommandPaletteItem>
          <CommandPaletteItem textValue="Reports" href="#">
            <ChartLineUpIcon size="1em" aria-hidden="true" />
            Reports
          </CommandPaletteItem>
        </CommandPaletteSection>
        <CommandPaletteSection title="Actions">
          <CommandPaletteItem textValue="Add a product">
            <PlusIcon size="1em" aria-hidden="true" />
            Add a product
          </CommandPaletteItem>
          <CommandPaletteItem textValue="Make a discount code">
            <TagIcon size="1em" aria-hidden="true" />
            Make a discount code
          </CommandPaletteItem>
          <CommandPaletteItem textValue="Export orders" onAction={onExport}>
            <DownloadSimpleIcon size="1em" aria-hidden="true" />
            Export orders
          </CommandPaletteItem>
        </CommandPaletteSection>
      </CommandPalette>
    </>
  );
}
