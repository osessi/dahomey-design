"use client";

/**
 * Accordion Gallery demo, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoPhoto, demoPhotoAlt } from "./media";
import * as React from "react";
import { Button } from "@/registry/dahomey/cojeev/ui/button";
import { ShapeArtwork } from "@/registry/dahomey/cojeev/ui/shape-artwork";
import { InfiniteSpiral } from "@/registry/dahomey/cojeev/ui/infinite-spiral";
import { AccordionGallery } from "@/registry/dahomey/cojeev/ui/accordion-gallery";
import { OptionWheel } from "@/registry/dahomey/cojeev/ui/option-wheel";
import { GrainDissolve } from "@/registry/dahomey/cojeev/ui/grain-dissolve";
import { WaveWipe } from "@/registry/dahomey/cojeev/ui/wave-wipe";
import { DitherDissolve } from "@/registry/dahomey/cojeev/ui/dither-dissolve";
import { signatureShapePaths } from "@/registry/dahomey/cojeev/lib/signature-shapes";
import type { ExampleProps } from "./types";

const galleryStudies = Object.entries(signatureShapePaths)
  .slice(0, 6)
  .map(([name, path], index) => ({
    id: name,
    title: ["Begin", "Gather", "Remember", "Grow", "Connect", "Return"][index],
    alt: demoPhotoAlt(index),
    description: [
      "Every useful thing begins with a little room to explore.",
      "Bring the pieces together and find the next useful step.",
      "Keep the things that matter close enough to return to.",
      "Let a small idea become a dependable daily practice.",
      "Give related thoughts a place to meet.",
      "Pick up the thread exactly where you left it.",
    ][index],
    src: demoPhoto(index + 0),
  }));
export function InfiniteSpiralExample({ variant }: ExampleProps) {
  const [replaced, setReplaced] = React.useState(false);
  const items = replaced
    ? [...galleryStudies]
        .reverse()
        .map((item) => ({ ...item, id: `${item.id}-replacement` }))
    : galleryStudies;
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", minWidth: 0 }}>
      <InfiniteSpiral
        items={items}
        direction={variant === "down" ? "down" : "up"}
      />
      <Button
        variant="secondary"
        aria-pressed={replaced}
        onClick={() => setReplaced((value) => !value)}
      >
        Replace images
      </Button>
    </div>
  );
}
export function AccordionGalleryExample({ variant }: ExampleProps) {
  return (
    <AccordionGallery
      items={galleryStudies.slice(0, 4)}
      orientation={variant === "vertical" ? "vertical" : "horizontal"}
    />
  );
}
export function OptionWheelExample({
  variant = "arc",
  wheelSide = "left",
}: ExampleProps) {
  const [selected, setSelected] = React.useState(0);
  const presentation =
    variant === "reel" || variant === "compact" ? variant : "arc";
  return (
    <div className="v-wheel-example">
      <OptionWheel
        presentation={presentation}
        side={variant === "right" ? "right" : wheelSide}
        selectedIndex={selected}
        onSelectionChange={setSelected}
        items={galleryStudies.map((item) => ({
          id: item.id,
          label: item.title,
          description: item.description,
        }))}
      />
      <p>
        Scroll to explore · Arrow keys to choose · The page scrolls again at
        either end.
      </p>
    </div>
  );
}
function GalleryScene({ second }: { second: boolean }) {
  return (
    <div
      style={{
        minHeight: 330,
        display: "grid",
        alignContent: "center",
        justifyItems: "center",
        gap: 16,
        padding: 28,
        background: second ? "var(--v-blue)" : "var(--v-pink)",
        color: "var(--v-on-accent)",
        textAlign: "center",
      }}
    >
      <ShapeArtwork
        name={second ? "clover-soft" : "daisy-12"}
        tone={second ? "olive" : "yellow"}
        width={150}
        height={150}
      />
      <strong
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: 30,
          lineHeight: 1.15,
        }}
      >
        {second ? "A little more possibility." : "A seed of an idea."}
      </strong>
      <p style={{ margin: 0, fontSize: 14 }}>
        {second ? "One thought, taking shape." : "Begin with something small."}
      </p>
    </div>
  );
}
function TransitionStudy({
  kind,
  variant,
}: {
  kind: "grain" | "wave" | "dither";
  variant?: string;
}) {
  const [active, setActive] = React.useState(false),
    [paused, setPaused] = React.useState(false);
  const tone =
    variant === "pink" ||
    variant === "olive" ||
    variant === "blue" ||
    variant === "yellow"
      ? variant
      : kind === "grain"
        ? "pink"
        : kind === "wave"
          ? "blue"
          : "olive";
  const Component =
    kind === "grain"
      ? GrainDissolve
      : kind === "wave"
        ? WaveWipe
        : DitherDissolve;
  return (
    <div style={{ display: "grid", gap: 18, width: "100%", minWidth: 0 }}>
      <Component
        tone={tone}
        active={active}
        paused={paused}
        first={<GalleryScene second={false} />}
        second={<GalleryScene second />}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Button
          onClick={() => setActive((value) => !value)}
          aria-pressed={active}
        >
          Change scene
        </Button>
        <Button
          variant="secondary"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
        >
          {paused ? "Enable transition" : "Use still transitions"}
        </Button>
      </div>
      <p style={{ margin: 0, fontSize: 14, color: "var(--v-text-2)" }}>
        Change direction during the transition. Still mode completes the
        selected scene immediately.
      </p>
    </div>
  );
}
export function GrainDissolveExample({ variant }: ExampleProps) {
  return <TransitionStudy kind="grain" variant={variant} />;
}
export function WaveWipeExample({ variant }: ExampleProps) {
  return <TransitionStudy kind="wave" variant={variant} />;
}
export function DitherDissolveExample({ variant }: ExampleProps) {
  return <TransitionStudy kind="dither" variant={variant} />;
}

export default AccordionGalleryExample;
