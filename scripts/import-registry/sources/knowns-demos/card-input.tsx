"use client";

import { useState } from "react";
import { CardInput, EMPTY_CARD_INPUT } from "@/components/ui/knowns/card-input/card-input";

export default function Demo() {
  const [card, setCard] = useState({ ...EMPTY_CARD_INPUT, number: "4242 4242 4242 4242", expiry: "08 / 29" });
  return (
    <div className="w-[420px]">
      <CardInput value={card} onChange={(next) => setCard(next)} askName />
    </div>
  );
}
