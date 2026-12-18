/**
 * Team 04, from Calm UI (https://calmui.dev).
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
    bio: "Former founder of Atlantique Fret. Early staff at Lagune Studio.",
    imageUrl:
      "/demo-media/avatars/bot-drone.webp",
  },
  {
    name: "Jane Doe",
    title: "Engineering Manager",
    bio: "Lead engineering teams at Ganvié Labs and Porto Cloud.",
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
    bio: "Founding design team at Ganvié Labs. Former Baobab and Cauri Pay.",
    imageUrl:
      "/demo-media/avatars/bot-monitor.webp",
  },
  {
    name: "Michael Brown",
    title: "UX Researcher",
    bio: "Lead user research for Palabre Chat. Contractor for Ciné Bénin.",
    imageUrl:
      "/demo-media/avatars/bot-capsule.webp",
  },
  {
    name: "Elizabeth Johnson",
    title: "Customer Success",
    bio: "Lead CX at Cauri Pay. Former Veille Ops.",
    imageUrl:
      "/demo-media/avatars/bot-android.webp",
  },
];

const Team = () => {
  return (
    <div className="mx-auto flex max-w-(--breakpoint-xl) flex-col justify-center gap-16 px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <b className="text-center font-medium text-muted-foreground text-sm uppercase">
          We&apos;re hiring!
        </b>
        <h2 className="mt-3 font-medium text-4xl tracking-tight sm:text-[2.75rem]">
          Team behind the product
        </h2>
        <p className="mt-4 text-pretty text-base text-muted-foreground sm:text-xl">
          Our philosophy is simple — hire a team of diverse, passionate people
          and foster a culture that empowers you to do you best work.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse sm:justify-center">
          <Button size="lg">Open Positions</Button>
          <Button size="lg" variant="outline">
            About Us
          </Button>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {teamMembers.map((member) => (
          <div
            className="flex flex-col items-center rounded-lg bg-accent px-6 py-8 text-center"
            key={member.name}
          >
            <Image
              alt={member.name}
              className="h-16 w-16 shrink-0 rounded-full bg-accent object-cover sm:h-20 sm:w-20"
              height={120}
              src={member.imageUrl}
              width={120}
            />
            <h3 className="mt-5 font-medium text-lg">{member.name}</h3>
            <p className="text-muted-foreground text-sm">{member.title}</p>
            <p className="mt-3 mb-6 text-pretty">{member.bio}</p>
            <div className="mt-auto flex items-center gap-4">
              <Link href="#" target="_blank">
                <TwitterIcon className="h-5 w-5 stroke-muted-foreground" />
              </Link>
              <Link href="#" target="_blank">
                <DribbbleIcon className="h-5 w-5 stroke-muted-foreground" />
              </Link>
              <Link href="#" target="_blank">
                <TwitchIcon className="h-5 w-5 stroke-muted-foreground" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
