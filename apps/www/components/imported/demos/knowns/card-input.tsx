"use client";

/**
 * Card input demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { CardInput, EMPTY_CARD_INPUT } from "@/registry/dahomey/knowns/card-input/card-input";

export default function Demo() {
  const [card, setCard] = useState({ ...EMPTY_CARD_INPUT, number: "4242 4242 4242 4242", expiry: "08 / 29" });
  return (
    <div className="w-[420px]">
      <CardInput value={card} onChange={(next) => setCard(next)} askName />
    </div>
  );
}
