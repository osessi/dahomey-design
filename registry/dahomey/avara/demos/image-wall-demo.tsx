"use client";

/**
 * Image Wall, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ImageWall, type WallItem } from "../blocks/ImageWallBlock";

// Screenshots of this library's own sections, captured from their previews.
const WALL_IMAGES: Record<string, string> = {
  "bento-showcase": "/demo-media/render-watch.webp",
  "book-appointment": "/demo-media/render-calabash.webp",
  "calendar": "/demo-media/render-rosette.webp",
  "chart": "/demo-media/render-speaker.webp",
  "collage-hero": "/demo-media/render-kora.webp",
  "data-flow": "/demo-media/render-envelope.webp",
  "data-grid": "/demo-media/render-headphones.webp",
  "fashion-hero": "/demo-media/render-speaker.webp",
  "footer": "/demo-media/render-jar.webp",
  "hero": "/demo-media/render-microphone.webp",
  "hero-carousel": "/demo-media/render-controller.webp",
  "honeycomb-hero": "/demo-media/render-bot-capsule.webp",
  "invoice": "/demo-media/render-orb.webp",
  "login-form": "/demo-media/render-envelope.webp",
  "navbar": "/demo-media/render-microphone.webp",
  "newsletter": "/demo-media/render-magnifier.webp",
  "gallery": "/demo-media/render-bot-cube.webp",
  "platform-grid": "/demo-media/render-djembe.webp",
  "pricing": "/demo-media/render-bot-cube.webp",
  "product-details": "/demo-media/render-orb.webp",
  "profile-page": "/demo-media/render-magnifier.webp",
  "reviews": "/demo-media/render-trophy.webp",
  "support-hero": "/demo-media/render-laptop.webp",
  "waitlist": "/demo-media/render-bot-android.webp",
};

const wall = (name: string, title: string): WallItem => ({
  title,
  image: WALL_IMAGES[name],
});

const ITEMS: WallItem[] = [
  wall("hero", "Word bounce hero"),
  wall("pricing", "Product showcase"),
  wall("bento-showcase", "Bento showcase"),
  wall("book-appointment", "Book appointment"),
  wall("collage-hero", "Collage hero"),
  wall("fashion-hero", "Fashion hero"),
  wall("hero-carousel", "Hero carousel"),
  wall("honeycomb-hero", "Honeycomb hero"),
  wall("gallery", "Gallery"),
  wall("newsletter", "Newsletter"),
  wall("waitlist", "Waitlist"),
  wall("footer", "Footer"),
  wall("support-hero", "Support hero"),
  wall("platform-grid", "Platform grid"),
  wall("profile-page", "Profile page"),
  wall("data-flow", "Data flow"),
  wall("navbar", "Navbar"),
  wall("login-form", "Login form"),
  wall("chart", "Chart"),
  wall("product-details", "Product details"),
  wall("reviews", "Reviews"),
  wall("calendar", "Calendar"),
  wall("invoice", "Invoice"),
  wall("data-grid", "Data grid"),
];

export default function ImageWallDemo({
  interval = true,
  intervalTime = 5500,
  order = "serial",
  zoom = 1.35,
  columns = 4,
  example = "window",
  highlightFocus = true,
  focus,
  draggable = false,
}: {
  /** Milliseconds the camera rests on a card, or boolean (`true` = `intervalTime` / 5500ms, `false` = off). */
  interval?: number | boolean;
  /** Custom interval time in milliseconds when `interval={true}`. Defaults to 5500. */
  intervalTime?: number;
  /** Card by card, or every card once per round in a random order. */
  order?: "serial" | "shuffle";
  /** The camera's resting scale. */
  zoom?: number;
  /** Columns in one tile. */
  columns?: number;
  /** `window` is a tall box, one card at a time; `band` a short strip that shows a few. */
  example?: "window" | "band";
  /** Whether the center card is bright while surrounding cards are slightly dimmed. */
  highlightFocus?: boolean;
  /** Alias for `highlightFocus`. */
  focus?: boolean;
  /** Whether the user can drag and pan the wall infinitely in all 4 directions. */
  draggable?: boolean;
}) {
  const isFocusable = focus ?? highlightFocus;
  const isIntervalEnabled = interval !== false && interval !== 0;
  const resolvedMs = typeof interval === "number" && interval > 0 ? interval : intervalTime;

  return (
    <div className="w-full overflow-hidden rounded-xl bg-background">
      <ImageWall
        items={ITEMS}
        interval={isIntervalEnabled ? resolvedMs : false}
        intervalTime={resolvedMs}
        order={order}
        zoom={example === "band" && zoom === 1.35 ? 0.72 : zoom}
        columns={columns}
        highlightFocus={isFocusable}
        draggable={draggable}
        className="h-[38rem] sm:h-[44rem]"
      />
    </div>
  );
}
