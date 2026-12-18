"use client";

/**
 * Message Status, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { MessageStatus, type MessageStatusValue } from "../../motion/message-status";
import { useAutoplay } from "./autoplay";

const STEPS: MessageStatusValue[] = ["sending", "sent", "delivered", "read"];

export function MessageStatusPreview() {
  const [step, setStep] = useState(0);
  const stage = useAutoplay(() => setStep((value) => (value + 1) % STEPS.length), 1200);

  return (
    <div {...stage}>
      <MessageStatus status={STEPS[step]} showLabel />
    </div>
  );
}
