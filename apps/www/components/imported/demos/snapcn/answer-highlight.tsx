"use client";

/**
 * Answer Highlight demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { AnswerHighlight as Composition } from "@/registry/dahomey/snapcn/answer-highlight";

const props = {
    "question": "Comment structurer la vidéo de démonstration ?",
    "answer": "Créez une composition par scène et gardez une chronologie déclarative : les mêmes réglages donnent toujours les mêmes images. Tout ce qui lit l'horloge pendant le rendu est un défaut que vous trouverez à l'export.",
    "statement": "gardez une chronologie déclarative",
    "word": "déclarative"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={190} fps={30} settleFrame={132} title="Réponse d'assistant surlignée" />;
}
