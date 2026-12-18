"use client";

/**
 * Answer Stream demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { AnswerStream as Composition } from "@/registry/dahomey/snapcn/answer-stream";

const props = {
    "question": "Comment mieux apparaître dans les réponses des assistants ?",
    "headline": "Votre score de visibilité : 34 %. Voici comment je l'améliorerais :",
    "answer": "J'analyse les questions où vous manquez…\nJ'ai trouvé 27 questions où vous devriez apparaître et où ce n'est pas encore le cas.",
    "model": "Auto"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={150} fps={30} settleFrame={120} modeProp="mode" title="Réponse d'IA qui s'écrit" />;
}
