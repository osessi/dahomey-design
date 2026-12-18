/**
 * Empty with Avatar Group, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UserPlusIcon } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/dahomey/avatar";
import { Button } from "@/components/dahomey/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../primitives/empty";

const teammates = [
  {
    name: "Maya Chen",
    initials: "MC",
    image: "/demo-media/avatars/bot-blob.webp",
  },
  {
    name: "Daniel Okafor",
    initials: "DO",
    image: "/demo-media/avatars/bot-capsule.webp",
  },
  {
    name: "Sofia Alvarez",
    initials: "SA",
    image: "/demo-media/avatars/bot-capsule.webp",
  },
];

export default function EmptyAvatarGroupDemo() {
  return (
    <Empty className="max-w-md">
      <EmptyHeader>
        <EmptyMedia>
          <AvatarGroup>
            {teammates.map((teammate) => (
              <Avatar key={teammate.name} size="lg">
                <AvatarImage alt={teammate.name} src={teammate.image} />
                <AvatarFallback>{teammate.initials}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        </EmptyMedia>
        <EmptyTitle>Invite your team</EmptyTitle>
        <EmptyDescription>
          This workspace only has you so far. Invite teammates to share
          projects, assign tasks and review work together.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <UserPlusIcon data-icon="inline-start" />
          Invite members
        </Button>
      </EmptyContent>
    </Empty>
  );
}
