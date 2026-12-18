/**
 * Item with Avatar, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MailIcon, MoreHorizontalIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/dahomey/avatar";
import { Button } from "@/components/dahomey/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "../../primitives/item";

export default function ItemWithAvatarDemo() {
  return (
    <div className="w-full max-w-md">
      <Item variant="outline">
        <ItemMedia>
          <Avatar className="size-10">
            <AvatarImage
              alt="Olivia Martin"
              src="/demo-media/avatars/bot-drone.webp"
            />
            <AvatarFallback>OM</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Olivia Martin</ItemTitle>
          <ItemDescription>olivia.martin@example.com</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button aria-label="Send email" size="icon-sm" variant="ghost">
            <MailIcon />
          </Button>
          <Button aria-label="More options" size="icon-sm" variant="ghost">
            <MoreHorizontalIcon />
          </Button>
        </ItemActions>
      </Item>
    </div>
  );
}
