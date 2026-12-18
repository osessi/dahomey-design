/**
 * Team 12, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from "@/lib/utils";

const teamMembers = [
  {
    name: "Liam Martinez",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Chief Technology Officer",
  },
  {
    name: "Ava Thompson",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Chief Executive Officer",
  },
  {
    name: "Sophia Patel",
    image: "/demo-media/avatars/bot-orb.webp",
    role: "Head of Design",
  },
  {
    name: "Noah Chen",
    image: "/demo-media/avatars/bot-blob.webp",
    role: "Product Manager",
  },
  {
    name: "Emma Garcia",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Software Engineer",
  },
  {
    name: "Ethan Kim",
    image: "/demo-media/avatars/bot-monitor.webp",
    role: "DevOps Engineer",
  },
  {
    name: "Mia Johnson",
    image: "/demo-media/avatars/bot-kinetic.webp",
    role: "Marketing Lead",
  },
  {
    name: "Oliver Singh",
    image: "/demo-media/avatars/bot-kinetic.webp",
    role: "Customer Success Manager",
  },
  {
    name: "Your Name",
    image: "/demo-media/avatars/bot-kinetic.webp",
    role: "Your Dream Role",
    isPlaceholder: true,
  },
];

const Team = () => {
  return (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <h2 className="text-balance text-center font-medium text-3xl tracking-tight sm:text-4xl md:text-[2.75rem]">
        Our core team
      </h2>
      <p className="mt-3 text-balance text-center text-lg text-muted-foreground tracking-[-0.01em] md:text-2xl">
        Passionate people building great products
      </p>

      <div className="mt-12 grid grid-cols-1 border border-e-0 border-b-0 max-sm:justify-center sm:mt-18 sm:grid-cols-2 lg:grid-cols-3">
        {teamMembers.map((member, index) => (
          <div
            className={cn("flex items-center gap-6 border-e border-b p-4", {
              "bg-[repeating-linear-gradient(315deg,color-mix(in_srgb,var(--muted),transparent_50%)_0,color-mix(in_srgb,var(--muted),transparent_50%)_1px,transparent_0,transparent_50%)] bg-size-[10px_10px] bg-fixed":
                member.isPlaceholder,
            })}
            key={index}
          >
            <div className="aspect-square w-20 shrink-0 overflow-hidden rounded bg-foreground/10 dark:bg-muted/75">
              {member.isPlaceholder ? null : (
                <img
                  alt={member.name}
                  height={80}
                  src={member.image}
                  width={80}
                />
              )}
            </div>
            <div>
              <p className="font-medium text-lg">{member.name}</p>
              <p className="mt-0.5 text-muted-foreground">{member.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
