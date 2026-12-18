"use client";

/**
 * Type Morph demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TypeMorph as Composition } from "@/registry/dahomey/snapcn/type-morph";

const props = {
    "lead": "Pas seulement ",
    "emphasis": "un messager.",
    "morphTo": "bien plus.",
    "finally_": "plus."
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={94} fps={30} settleFrame={81} title="Machine à écrire qui se transforme" />;
}
