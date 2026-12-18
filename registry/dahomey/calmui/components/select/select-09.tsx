"use client";

/**
 * Select with Avatars, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/dahomey/avatar";
import { Field, FieldLabel } from "../../primitives/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/dahomey/select";

const people = [
  {
    label: "Olivia Martin",
    value: "olivia",
    initials: "OM",
    image: "/demo-media/avatars/bot-drone.webp",
  },
  {
    label: "Ethan Brooks",
    value: "ethan",
    initials: "EB",
    image: "/demo-media/avatars/bot-kinetic.webp",
  },
  {
    label: "Sofia Reyes",
    value: "sofia",
    initials: "SR",
    image: "/demo-media/avatars/bot-monitor.webp",
  },
  {
    label: "Daniel Kim",
    value: "daniel",
    initials: "DK",
    image: "/demo-media/avatars/bot-monitor.webp",
  },
];

type Person = (typeof people)[number];

function PersonAvatar({ person }: { person: Person }) {
  return (
    <Avatar size="sm">
      <AvatarImage alt={person.label} src={person.image} />
      <AvatarFallback>{person.initials}</AvatarFallback>
    </Avatar>
  );
}

export default function SelectWithAvatarsDemo() {
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="select-assignee">Assignee</FieldLabel>
      <Select defaultValue="olivia" items={people}>
        <SelectTrigger className="w-full" id="select-assignee">
          <SelectValue>
            {(value: string) => {
              const person = people.find((item) => item.value === value);
              if (!person) {
                return "Select an assignee";
              }
              return (
                <span className="flex items-center gap-2">
                  <PersonAvatar person={person} />
                  {person.label}
                </span>
              );
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {people.map((person) => (
              <SelectItem key={person.value} value={person.value}>
                <PersonAvatar person={person} />
                {person.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}
