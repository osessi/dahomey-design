"use client";

/**
 * Support Hero, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SupportHero } from "../blocks/SupportHeroBlock";
import { CalendarDays, Headphones, MessagesSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const AVATARS = [
  { src: "/demo-media/avatars/bot-monitor.webp", alt: "" },
  { src: "/demo-media/avatars/bot-blob.webp", alt: "" },
  { src: "/demo-media/avatars/bot-blob.webp", alt: "" },
  { src: "/demo-media/avatars/bot-cube.webp", alt: "" },
];

export default function SupportHeroDemo({
  reveal = "immediate",
  rounded = true,
  accent,
  color,
}: {
  /** In the docs the section is already on screen, so play at once. */
  reveal?: "in-view" | "immediate";
  rounded?: boolean;
  accent?: string;
  color?: string;
}) {
  return (
    <SupportHero
      reveal={reveal}
      accent={accent}
      color={color}
      heading="AI-Driven Support To Boost Your Business Growth"
      subtitle="A platform that helps customer service leaders provide efficient, high-quality support at scale with an AI agent, improving speed and quality across all channels, 24/7."
      cta={{ label: "Book a demo", onClick: () => {} }}
      className={cn("max-w-6xl", rounded && "overflow-hidden rounded-[28px]")}
    >
      <SupportHero.Integrations
        icons={[<Headphones key="d" />, <MessagesSquare key="s" />, <CalendarDays key="c" />]}
        title="Integrations"
        text="Way better at getting things done than human agents"
      />

      <SupportHero.Photo
        src={"/demo-media/render-mask.webp"}
        alt="A support agent on a call at her laptop"
        label="Transcript"
        position="58% center"
        className="lg:row-span-2 lg:h-auto"
      />

      <SupportHero.Stat
        value={83}
        suffix="%"
        caption="Up to 83% of conversations autonomously resolved"
        image="/demo-media/render-cup.webp"
        imageAlt="A laptop on a desk showing an AI assistant asking what it can help with"
        imagePosition="70% center"
      />

      <SupportHero.Photo src={"/demo-media/render-watch.webp"} alt="A team working through charts on a laptop" position="center 40%" />

      <SupportHero.Stat
        value={5.5}
        decimals={1}
        suffix="B"
        caption="More efficient than human representatives"
        image="/demo-media/render-trophy.webp"
        imageAlt="A phone propped against a laptop, an AI chat open on its screen"
        imagePosition="65% center"
      />

      <SupportHero.Team
        title={
          <>
            Automated
            <br />
            Customer Service
            <br />
            Quality
          </>
        }
        avatars={AVATARS}
      />
    </SupportHero>
  );
}
