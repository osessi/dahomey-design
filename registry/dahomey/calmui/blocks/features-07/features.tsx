/**
 * Features 07, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BookCheck, ChartPie, FolderSync, Goal, Users, Zap } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Goal,
    title: "Identify opportunities",
    description:
      "Easily uncover untapped areas to explore and expand your reach.",
    image: "/demo-media/render-envelope.webp",
  },
  {
    icon: BookCheck,
    title: "Build authority",
    description: "Create valuable content that resonates and inspires trust.",
    image: "/demo-media/render-cup.webp",
  },
  {
    icon: ChartPie,
    title: "Instant insights",
    description: "Gain immediate, actionable insights with a quick glance.",
    image: "/demo-media/render-bell.webp",
  },
  {
    icon: Users,
    title: "Engage with your audience",
    description: "Boost audience engagement with interactive features.",
    image: "/demo-media/render-laptop.webp",
  },
  {
    icon: FolderSync,
    title: "Automate your workflow",
    description: "Streamline your processes by automating repetitive tasks.",
    image: "/demo-media/render-hut.webp",
  },
  {
    icon: Zap,
    title: "Accelerate growth",
    description: "Supercharge your growth by implementing strategies.",
    image: "/demo-media/render-cup.webp",
  },
  {
    icon: BookCheck,
    title: "Build authority",
    description: "Create valuable content that resonates and inspires trust.",
    image: "/demo-media/render-trophy.webp",
  },
  {
    icon: ChartPie,
    title: "Instant insights",
    description: "Gain immediate, actionable insights with a quick glance.",
    image: "/demo-media/render-calabash.webp",
  },
  {
    icon: Goal,
    title: "Identify opportunities",
    description:
      "Easily uncover untapped areas to explore and expand your reach.",
    image: "/demo-media/render-controller.webp",
  },
];

const Features = () => {
  return (
    <div className="px-6 py-20">
      <div className="mx-auto w-full max-w-(--breakpoint-xl)">
        <h2 className="text-4xl font-medium tracking-tight text-pretty sm:mx-auto sm:max-w-xl sm:text-center md:leading-[1.2]">
          Strengthen your strategy
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground text-xl -tracking-[0.01em] sm:text-center md:text-2xl">
          No complex configs. Just copy, paste, and start building
        </p>
        <div className="mt-12 grid gap-6 sm:mt-18 sm:gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Link href="#" key={index}>
              <div className="-mx-2 flex max-w-lg items-center gap-6 rounded-lg sm:mx-0">
                <div className="aspect-square h-24 shrink-0 overflow-hidden rounded-lg /20 bg-muted">
                  <img
                    alt=""
                    className="size-full object-cover"
                    height={96}
                    src={feature.image}
                    width={96}
                  />
                </div>
                <div className="">
                  <span className="font-medium text-lg tracking-[-0.015em]">
                    {feature.title}
                  </span>
                  <p className="mt-1 text-pretty text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Features;
