"use client";

/**
 * Collage Hero, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CollageHero } from "../blocks/CollageHeroBlock";
import { cn } from "@/lib/utils";

const PHOTOS = [
  { src: "/demo-media/render-watch.webp", alt: "Wooden toy dinosaurs posed atop a pile of books" },
  { src: "/demo-media/render-magnifier.webp", alt: "A toddler building with timber blocks on the rug", position: "center 40%" },
  { src: "/demo-media/render-calabash.webp", alt: "Kids painting side by side around a small table" },
  { src: "/demo-media/render-fa-sign.webp", alt: "An educator guiding a young girl's brushwork", position: "40% top" },
  { src: "/demo-media/render-cup.webp", alt: "A little boy clutching a toy wooden dinosaur" },
  { src: "/demo-media/render-kora.webp", alt: "Kids gathered on the lawn with their playthings" },
  { src: "/demo-media/render-bell.webp", alt: "A grinning girl next to a paper lion pinned to the wall", position: "center 35%" },
];

export default function CollageHeroDemo({
  reveal = "immediate",
  rounded = true,
  accent,
  color,
}: {
  /** In the docs the section is already on screen, so play at once. */
  reveal?: "in-view" | "immediate";
  rounded?: boolean;
  /** Pins the accent (badge, first coloured word, pills); the theme's primary by default. */
  accent?: string;
  color?: string;
}) {
  return (
    <CollageHero
      reveal={reveal}
      accent={accent}
      color={color}
      brand="PlayMeadow"
      heading={
        <>
          A bright place
          <br />
          to <em>discover</em> and <em>imagine</em>
        </>
      }
      tags={[{ label: "#grow" }, { label: "#laugh" }, { label: "#build" }]}
      caption="Gentle, fun care for young explorers"
      photos={PHOTOS}
      quote="Our preschool is a cosy, friendly place where every child feels secure, curious and eager to discover something new each day."
      scrollLabel="Keep scrolling"
      className={cn("max-w-6xl", rounded && "rounded-[28px] border border-border")}
    />
  );
}
