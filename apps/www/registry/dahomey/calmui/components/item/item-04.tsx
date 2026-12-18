/**
 * Item with Icon, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShieldAlertIcon } from "lucide-react";

import { Button } from "@/components/dahomey/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "../../primitives/item";

export default function ItemWithIconDemo() {
  return (
    <div className="w-full max-w-md">
      <Item variant="outline">
        <ItemMedia variant="icon">
          <ShieldAlertIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>New sign-in from a desktop browser</ItemTitle>
          <ItemDescription>
            Lisbon, Portugal · Today at 9:41 AM. If this wasn&apos;t you,
            secure your account.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" variant="outline">
            Review
          </Button>
        </ItemActions>
      </Item>
    </div>
  );
}
