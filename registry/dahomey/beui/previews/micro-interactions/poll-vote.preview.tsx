"use client";

/**
 * Poll Vote, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PollVote } from "../../motion/poll-vote";
import { useAutoplay } from "./autoplay";

const OPTIONS = [
  { id: "springs", label: "Springs", votes: 42 },
  { id: "curves", label: "Easing curves", votes: 27 },
  { id: "both", label: "Both, it depends", votes: 31 },
];
// Vote, move the vote, clear; then vote again.
const STEPS = [null, "springs", "both", null, "curves", null];

export function PollVotePreview() {
  const [step, setStep] = useState(0);
  const stage = useAutoplay(() => setStep((value) => (value + 1) % STEPS.length), 1800);

  return (
    <div {...stage} className="w-72">
      <PollVote
        sound
        options={OPTIONS}
        value={STEPS[step]}
        onValueChange={(next) => setStep(Math.max(0, STEPS.indexOf(next)))}
      />
    </div>
  );
}
