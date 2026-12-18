/**
 * Team 02, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Image from "next/image";

const teamMembers = [
  {
    name: "John Doe",
    title: "Founder & CEO",
    bio: "Former co-founder of Atlantique Fret. Early staff at Lagune Studio and Ouémé Data.",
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
  {
    name: "Michael Brown",
    title: "UX Researcher",
    bio: "Lead user research for Palabre Chat. Contractor for Ciné Bénin and Savane Academy.",
    imageUrl:
      "/demo-media/avatars/bot-capsule.webp",
  },
  {
    name: "Elizabeth Johnson",
    title: "Customer Success",
    bio: "Lead CX at Cauri Pay. Former Veille Ops and Garde Sécurité.",
    imageUrl:
      "/demo-media/avatars/bot-android.webp",
  },
];

const Team = () => {
  return (
    <div className="mx-auto flex max-w-(--breakpoint-xl) flex-col justify-center px-6 py-8 sm:py-20 lg:px-8">
      <b className="font-medium text-muted-foreground text-sm uppercase">
        Our team
      </b>
      <h2 className="mt-4 font-medium text-3xl tracking-tight md:text-4xl">
        Meet the people behind the product
      </h2>
      <p className="mt-3 text-pretty text-lg text-muted-foreground -tracking-[0.01em] sm:text-xl">
        We&apos;re a 100% remote team spread all across the world. Join us!
      </p>

      <div className="mt-14 grid w-full grid-cols-1 gap-x-8 gap-y-12 sm:mt-20 sm:grid-cols-2 md:grid-cols-4">
        {teamMembers.map((member) => (
          <div key={member.name}>
            <Image
              alt={member.name}
              className="h-20 w-20 rounded-full bg-secondary object-cover"
              height={120}
              src={member.imageUrl}
              width={120}
            />
            <h3 className="mt-4 font-medium text-lg">{member.name}</h3>
            <p className="text-muted-foreground text-sm">{member.title}</p>
            <p className="mt-3 text-foreground/90">{member.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
