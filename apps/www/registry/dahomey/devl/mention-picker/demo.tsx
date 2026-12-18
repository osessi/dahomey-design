/**
 * Mention Picker, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MentionPicker, type MentionPerson } from "./mention-picker";

const ana: MentionPerson = { id: "ana", name: "Ana Ruiz", initials: "AR", role: "Design", status: "online", avatarClassName: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]" };
const sam: MentionPerson = { id: "sam", name: "Sam Okafor", initials: "SO", role: "Engineering", status: "away", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" };
const leo: MentionPerson = { id: "leo", name: "Leo Brandt", initials: "LB", role: "Product", status: "online", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" };
const ivy: MentionPerson = { id: "ivy", name: "Ivy Chen", initials: "IC", role: "Support", status: "offline", avatarClassName: "bg-brand-2/15 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]" };
const kai: MentionPerson = { id: "kai", name: "Kai Moreno", initials: "KM", role: "Marketing", status: "online", avatarClassName: "bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]" };

export default function MentionPickerDemo() {
  return (
    <MentionPicker
      channel="launch"
      channels={[
        { id: "c1", name: "launch", members: 6 },
        { id: "c2", name: "design-crit", members: 14 },
        { id: "c3", name: "support-escalations", members: 9 },
      ]}
      currentUser={{ id: "me", name: "Mara Lind", initials: "ML", avatarClassName: "bg-surface-3 text-foreground/80" }}
      files={[
        { id: "f1", name: "Q4 launch plan", location: "Marketing", type: "doc" },
        { id: "f2", name: "Pricing page v3", location: "Design", type: "image" },
        { id: "f3", name: "Kickoff deck", location: "Leadership", type: "slides" },
      ]}
      messages={[
        {
          id: "m1",
          author: ana,
          time: "10:12",
          segments: [
            { type: "text", text: "Hero copy is final in " },
            { type: "mention", kind: "file", id: "f1", label: "Q4 launch plan" },
            { type: "text", text: ". " },
            { type: "mention", kind: "person", id: "sam", label: "Sam Okafor" },
            { type: "text", text: "can you sanity-check the prices before Thursday?" },
          ],
        },
        {
          id: "m2",
          author: sam,
          time: "10:20",
          segments: [{ type: "text", text: "On it. Numbers match the sheet except annual Team, flagging that one." }],
        },
      ]}
      people={[ana, sam, leo, ivy, kai]}
    />
  );
}
