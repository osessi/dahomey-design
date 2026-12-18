"use client";

/**
 * Portal Intro demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { PortalIntro as Composition } from "@/registry/dahomey/snapcn/portal-intro";

const props = {
    "lead": "votre film de lancement",
    "trail": "en code",
    "title": "Voici",
    "brand": "Lagune",
    "image": "/demo-media/photos/ganvie-lac.webp",
    "chipImage": "/demo-media/photos/kente-motifs.webp",
    "logoSrc": "/brand/ifa-96.png"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={108} fps={30} settleFrame={101} modeProp="mode" title="Phrase qui s'ouvre sur une image" />;
}
