"use client";

/**
 * Upvote Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { UpvoteButton } from "../../motion/upvote-button";
import { useAutoplay } from "./autoplay";

export function UpvoteButtonPreview() {
  const [voted, setVoted] = useState(false);
  const stage = useAutoplay(() => setVoted((value) => !value), 2200);

  return (
    <div {...stage}>
      <UpvoteButton sound count={482} voted={voted} onVotedChange={setVoted} />
    </div>
  );
}
