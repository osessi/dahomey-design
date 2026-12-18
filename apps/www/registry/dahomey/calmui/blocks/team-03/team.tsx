/**
 * Team 03, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PaletteIcon as DribbbleIcon, RadioIcon as TwitchIcon, AtSignIcon as TwitterIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/dahomey/button";

const teamMembers = [
  {
    name: "John Doe",
    title: "Founder & CEO",
    bio: "Former co-founder of Atlantique Fret. Early staff at Lagune Studio.",
    imageUrl:
      "/demo-media/avatars/bot-drone.webp",
  },
  {
    name: "Jane Doe",
    title: "Engineering Manager",
    bio: "Lead engineering teams at Ganvié Labs, Kora Systems and Porto Cloud.",
    imageUrl:
      "/demo-media/avatars/bot-capsule.webp",
  },
  {
    name: "Bob Smith",
    title: "Product Manager",
    bio: "Former PM for Mono Tasks, Savane Academy and Delta Works.",
    imageUrl:
      "/demo-media/avatars/bot-capsule.webp",
  },
  {
    name: "Peter Johnson",
    title: "Frontend Developer",
    bio: "Former frontend dev for Mono Tasks, Cauri Pay and Nokoué Mail.",
    imageUrl:
      "/demo-media/avatars/bot-monitor.webp",
  },
  {
    name: "David Lee",
    title: "Backend Developer",
    bio: "Lead backend dev at Ouémé Data. Former Ouémé Data and Palabre Video.",
    imageUrl:
      "/demo-media/avatars/bot-drone.webp",
  },
  {
    name: "Sarah Williams",
    title: "Product Designer",
    bio: "Founding design team at Ganvié Labs. Former Baobab, Cauri Pay and Tilé.",
    imageUrl:
      "/demo-media/avatars/bot-monitor.webp",
  },
];

const Team = () => {
  return (
    <div className="mx-auto flex max-w-(--breakpoint-xl) flex-col justify-center gap-14 px-6 py-20 lg:flex-row lg:px-8">
      <div className="sm:max-w-sm lg:max-w-xs">
        <b className="font-medium text-muted-foreground text-sm uppercase">
          Our team
        </b>
        <h2 className="mt-3 font-medium text-3xl tracking-tight md:text-4xl">
          Leadership Team
        </h2>
        <p className="mt-4 text-base text-foreground/80 sm:text-lg">
          We&apos;re a cross-disciplinary team that loves to create great
          experiences for our customers.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse sm:justify-end">
          <Button size="lg">Open Positions</Button>
          <Button size="lg" variant="outline">
            About Us
          </Button>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 md:grid-cols-3">
        {teamMembers.map((member) => (
          <div className="flex items-start gap-4 md:flex-col" key={member.name}>
            <Image
              alt={member.name}
              className="h-16 w-16 shrink-0 rounded-full bg-secondary object-cover sm:h-20 sm:w-20"
              height={120}
              src={member.imageUrl}
              width={120}
            />
            <div>
              <h3 className="font-medium text-lg">{member.name}</h3>
              <p className="text-muted-foreground text-sm">{member.title}</p>
              <p className="mt-2 text-foreground/90">{member.bio}</p>
              <div className="mt-4 flex items-center gap-2.5">
                <Button
                  render={<Link href="#" target="_blank" />}
                  size="icon"
                  variant="secondary"
                >
                  <TwitterIcon className="stroke-muted-foreground" />
                </Button>
                <Button
                  render={<Link href="#" target="_blank" />}
                  size="icon"
                  variant="secondary"
                >
                  <DribbbleIcon className="stroke-muted-foreground" />
                </Button>
                <Button
                  render={<Link href="#" target="_blank" />}
                  size="icon"
                  variant="secondary"
                >
                  <TwitchIcon className="stroke-muted-foreground" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
