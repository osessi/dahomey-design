"use client";

/**
 * Follow Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { FollowButton } from "../../motion/follow-button";
import { useAutoplay } from "./autoplay";

export function FollowButtonPreview() {
  const [following, setFollowing] = useState(false);
  // Long enough for the spinner, the check and the open to play out.
  const stage = useAutoplay(() => setFollowing((value) => !value), 2800);

  return (
    <div {...stage}>
      <FollowButton sound following={following} onFollowingChange={setFollowing} />
    </div>
  );
}
