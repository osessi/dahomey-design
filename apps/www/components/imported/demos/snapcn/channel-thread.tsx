"use client";

/**
 * Channel Thread demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { ChannelThread as Composition } from "@/registry/dahomey/snapcn/channel-thread";

const props = {
    "messages": [
      {
        "author": "Aïcha",
        "time": "9:41",
        "avatar": "/demo-media/avatars/bot-orb.webp",
        "text": "Le film pour jeudi ?"
      },
      {
        "author": "Aïcha",
        "time": "9:41",
        "avatar": "/demo-media/avatars/bot-orb.webp",
        "text": "Rien n'est tourné."
      },
      {
        "author": "Koffi",
        "time": "9:42",
        "avatar": "/demo-media/avatars/bot-cube.webp",
        "text": "C'est déjà fait."
      },
      {
        "author": "Koffi",
        "time": "9:42",
        "avatar": "/demo-media/avatars/bot-cube.webp",
        "text": "Monté ce matin."
      }
    ]
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={110} fps={30} settleFrame={109} modeProp="mode" title="Fil d'équipe qui se remplit" />;
}
