"use client";

/**
 * Fashion Hero, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DEFAULT_FASHION_AVATARS, FashionHero, type Look } from "../blocks/FashionHeroBlock";
import { cn } from "@/lib/utils";

// Studio shots from Pexels (free to use). Each sits on a colour that echoes
// the outfit, multiplied on so a plain background takes the tone.

const LOOKS: Look[] = [
  { src: "/demo-media/render-padlock.webp", alt: "Model in a pink blouse and lime-green pants against yellow", tone: "var(--primary)", blend: false, position: "50% 25%" },
  { src: "/demo-media/render-bot-monitor.webp", alt: "Smiling model in a black top", tone: "var(--primary)", position: "50% 30%" },
  { src: "/demo-media/render-gift.webp", alt: "Model in a blush dress, chin resting on her hand", tone: "var(--destructive)", blend: false, position: "50% 15%" },
  { src: "/demo-media/render-orb.webp", alt: "Model in a blue pinstripe shirt, mid-gesture", tone: "var(--primary)", position: "50% 20%" },
  { src: "/demo-media/render-cowrie.webp", alt: "Model in a coral shirtdress, hands tucked in pockets", tone: "var(--primary)", position: "50% 20%" },
  { src: "/demo-media/render-watch.webp", alt: "Model in a grey hooded top, hood raised", tone: "var(--brand-3)", position: "50% 15%" },
  { src: "/demo-media/render-speaker.webp", alt: "Man wearing a dark leather jacket", tone: "var(--brand-3)", position: "50% 25%" },
];

const AVATARS = DEFAULT_FASHION_AVATARS;

export default function FashionHeroDemo({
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
    <FashionHero
      reveal={reveal}
      accent={accent}
      color={color}
      heading="Refresh Your Look With Daring Designs"
      avatars={AVATARS}
      avatarsHref="#community"
      looks={LOOKS}
      cta={{ label: "Shop new arrivals", href: "#collections" }}
      quote={{
        text: "Moda Lane pieces feel modern and confident, just the refresh my closet was missing. Great fabrics, great feel!",
        author: "Nadia K.",
      }}
      teaser={{ index: "01", label: "Journal", title: "Update Your Wardrobe With New-Season Picks", href: "#stories" }}
      className={cn("max-w-6xl", rounded && "rounded-[28px] border border-border")}
    />
  );
}
