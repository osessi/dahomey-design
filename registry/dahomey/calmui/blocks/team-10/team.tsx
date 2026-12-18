"use client";

/**
 * Team 10, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Palette as Dribbble, Code as Github, AtSign as Twitter } from "lucide-react";
import Link from "next/link";
import React from "react";
import { cn } from "@/lib/utils";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../primitives/carousel";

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
  const [api, setApi] = React.useState<CarouselApi | null>(null);
  const [count, setCount] = React.useState(0);
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <h2 className="text-balance text-center font-medium text-3xl tracking-tight sm:text-4xl md:text-[2.75rem]">
        Our core team
      </h2>
      <p className="mt-3 text-balance text-center text-lg text-muted-foreground tracking-[-0.01em] md:text-2xl">
        Passionate people building great products
      </p>

      <div className="mt-14">
        <Carousel
          opts={{
            align: "start",
          }}
          setApi={setApi}
        >
          <CarouselContent>
            {teamMembers.map((member, index) => (
              <CarouselItem
                className="sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
                key={index}
              >
                <div className="border bg-muted py-12">
                  <div className="mx-auto aspect-square max-w-40 select-none overflow-hidden rounded-full bg-muted">
                    <img alt={member.name} src={member.image} />
                  </div>
                  <p className="mt-6 text-center font-medium text-lg">
                    {member.name}
                  </p>
                  <p className="mt-0.5 text-center text-muted-foreground">
                    {member.role}
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-4">
                    <Link href="#" target="_blank">
                      <Twitter className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                    </Link>
                    <Link href="#" target="_blank">
                      <Github className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                    </Link>
                    <Link href="#" target="_blank">
                      <Dribbble className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                    </Link>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />

          <div className="mt-6 flex items-center justify-center gap-2">
            {Array.from({ length: count }).map((_, index) => (
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  current === index + 1 ? "bg-foreground" : "bg-foreground/20"
                )}
                key={index}
              />
            ))}
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default Team;
