/**
 * Team 08, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Palette as Dribbble, Code as Github, AtSign as Twitter } from "lucide-react";
import Link from "next/link";

const teamMembers = [
  {
    name: "Liam Martinez",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Chief Executive Officer",
  },
  {
    name: "Ava Thompson",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Chief Technology Officer",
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

      <div className="mt-12 grid grid-cols-1 gap-1 rounded-xl /75 bg-muted p-1 sm:mt-16 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 dark:border-border/60">
        {teamMembers.map((member, index) => (
          <div
            className="rounded-lg /85 bg-background py-8 dark:border-foreground/13"
            key={index}
          >
            <div className="mx-auto aspect-square max-w-48 overflow-hidden rounded-xl bg-muted">
              <img alt={member.name} src={member.image} />
            </div>
            <p className="mt-6 text-center font-medium text-lg">
              {member.name}
            </p>
            <p className="text-center text-muted-foreground">{member.role}</p>
            <div className="mt-5 flex items-center justify-center gap-4">
              <Link href="#" target="_blank">
                <Twitter className="h-5 w-5 text-muted-foreground hover:text-primary" />
              </Link>
              <Link href="#" target="_blank">
                <Github className="h-5 w-5 text-muted-foreground hover:text-primary" />
              </Link>
              <Link href="#" target="_blank">
                <Dribbble className="h-5 w-5 text-muted-foreground hover:text-primary" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
