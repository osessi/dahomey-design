"use client";

/**
 * Bento Showcase, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BentoShowcase, type BentoPlan, type BentoStat } from "../blocks/BentoShowcaseBlock";
import { cn } from "@/lib/utils";

const HERO_PHOTO = "/demo-media/render-bot-cube.webp";
const TEAM_PHOTO = "/demo-media/render-envelope.webp";

const AVATARS = ["/demo-media/avatars/bot-cube.webp", "/demo-media/avatars/bot-capsule.webp", "/demo-media/avatars/bot-android.webp"];

const CASE_STUDIES = [
  {
    quote: "More deals closed and more meetings booked for an IT services vendor",
    metrics: [{ value: "+64%", label: "Win rate" }, { value: "$230K", label: "New revenue" }],
  },
  {
    quote: "Hours back: triple the weekly demos on the calendar for a B2B startup",
    metrics: [{ value: "+80%", label: "Meetings" }, { value: "$150K", label: "New pipeline" }],
  },
  {
    quote: "Fully booked delivery windows and fewer late drop-offs for a courier",
    metrics: [{ value: "+40%", label: "Punctual" }, { value: "$95K", label: "Cost cut" }],
  },
];

const STATS: BentoStat[] = [
  { value: ">28,000", caption: "Average prospects sourced each month", tone: "cream", ornament: "spheres" },
  { value: "$165M", caption: "In revenue won for partners to date", tone: "lilac", ornament: "ring" },
  { value: "220+", caption: "Reps taking calls for clients today", tone: "ink", ornament: "drops" },
];

const PLANS: [BentoPlan, BentoPlan] = [
  {
    rank: "#2",
    name: "Growth",
    price: "$3,200",
    note: "A promised 8–12 vetted prospects every month",
    image: "/demo-media/render-bot-orb.webp",
    benefits: ["Prospect vetting", "Account research", "Cold email sequences"],
    action: "Get started",
  },
  {
    rank: "#3",
    name: "Scale",
    image: "/demo-media/render-trophy.webp",
  },
];

// Four photos and two figure discs make six cells — an even count keeps the
// high/low rhythm intact across the loop.
const TEAM = [
  { src: "/demo-media/render-fa-sign.webp", alt: "Overhead view of a workspace with a laptop, notebook and mug" },
  { src: "/demo-media/render-gift.webp", alt: "A pair of reps working side by side" },
  { src: "/demo-media/render-padlock.webp", alt: "A rep on the phone, grinning at a teammate" },
  { src: "/demo-media/render-gift.webp", alt: "A rep typing away at a laptop" },
];

export default function BentoShowcaseDemo({
  rounded = true,
}: {
  /** Round the section's corners — off when it is the page. */
  rounded?: boolean;
}) {
  return (
    <BentoShowcase className={cn("max-w-6xl", rounded && "rounded-[36px]")}>
      <BentoShowcase.Hero
        label="Managed call centre"
        photo={HERO_PHOTO}
        photoAlt="A call centre rep in a headset, working at a laptop"
        chat={{
          from: "Lena",
          fromRole: "Account rep",
          message: "Hello! Could you drop the booking I made for Sam Ortega a few days ago, please?",
          as: "Callnest",
          reply: "Of course, it's cancelled for you right now!",
        }}
        avatars={AVATARS}
      >
        <em>Chosen by</em> thousands of sales teams
      </BentoShowcase.Hero>

      <BentoShowcase.CaseStudies rating={5} reviews={42} items={CASE_STUDIES} />

      <BentoShowcase.Headline label="Call handling" photo={TEAM_PHOTO} photoAlt="The call team at work, wearing headsets">
        We pick up the
        <br />
        phone while you <em>grow the company</em>
      </BentoShowcase.Headline>

      <BentoShowcase.Stats items={STATS} />

      <BentoShowcase.Phone plans={PLANS} />

      <BentoShowcase.Team photos={TEAM} stat={{ value: "96%", caption: "Calls resolved inside target time" }} />
    </BentoShowcase>
  );
}
