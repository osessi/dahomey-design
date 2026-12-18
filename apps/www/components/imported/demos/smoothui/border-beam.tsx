"use client";

/**
 * Border Beam demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import BorderBeam from "@/registry/dahomey/smoothui/border-beam";
import Image from "next/image";
import { useState } from "react";
import { DemoOptionButton, DemoOptionsPanel } from "./_demo-options";
import { GALLERY_ART } from "./_gallery-art";

const BeamArt = () => (
  <div className="relative aspect-[16/9] w-56 overflow-hidden rounded-[inherit]">
    <Image
      {...GALLERY_ART.terraces}
      className="object-cover"
      fill
      sizes="224px"
      unoptimized
    />
  </div>
);

const beamInner =
  "flex min-h-[120px] min-w-[180px] items-center justify-center p-6";

const TightCornersDemo = () => (
  <div className="flex items-center justify-center p-8">
    <BorderBeam className="bg-background" duration={5} radius={6} size={84}>
      <BeamArt />
    </BorderBeam>
  </div>
);

const PillDemo = () => (
  <div className="flex items-center justify-center p-8">
    <BorderBeam
      borderWidth={1.5}
      className="bg-background"
      duration={4.5}
      radius={999}
    >
      <div className={beamInner} />
    </BorderBeam>
  </div>
);

const SquircleDemo = () => (
  <div className="flex items-center justify-center p-8">
    <BorderBeam duration={6} radius="squircle" size={92}>
      <div className={beamInner} />
    </BorderBeam>
  </div>
);

const TwoBeamsDemo = () => (
  <div className="flex items-center justify-center p-8">
    <BorderBeam
      beams={2}
      borderWidth={2}
      className="bg-background"
      duration={7}
      radius={20}
      size={76}
    >
      <div className={beamInner} />
    </BorderBeam>
  </div>
);

const CustomColorsDemo = () => (
  <div className="flex items-center justify-center p-8">
    <BorderBeam
      borderWidth={1.5}
      className="bg-background"
      colorFrom="var(--brand-2)"
      colorTo="var(--brand-3)"
      duration={5.5}
      radius={20}
      size={96}
    >
      <div className={beamInner} />
    </BorderBeam>
  </div>
);

const ReverseDemo = () => {
  const [isActive, setIsActive] = useState(true);

  return (
    <div className="flex items-center justify-center p-8">
      <BorderBeam
        active={isActive}
        className="bg-background"
        duration={4}
        pauseOnHover
        radius={20}
        reverse
      >
        <BeamArt />
      </BorderBeam>
      <DemoOptionsPanel>
        <DemoOptionButton onClick={() => setIsActive((value) => !value)}>
          {isActive ? "Pause beam" : "Resume beam"}
        </DemoOptionButton>
      </DemoOptionsPanel>
    </div>
  );
};

export const demoScenes = {
  "Custom Colors": CustomColorsDemo,
  Features: TightCornersDemo,
  Pill: PillDemo,
  Reverse: ReverseDemo,
  Squircle: SquircleDemo,
  "Tight Corners": TightCornersDemo,
  "Two Beams": TwoBeamsDemo,
};

export default function BorderBeamDemo() {
  return <TightCornersDemo />;
}
