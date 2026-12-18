"use client";

/**
 * Champ numérique à pas demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { NumberField } from "@/registry/dahomey/vipui/ui/number-field";

function NumberFieldDemo() {
  const [quantity, setQuantity] = useState(2);
  return (
    <div className="w-full max-w-xs">
      <NumberField
        label="Seats"
        description="Choose between 1 and 10 seats."
        minValue={1}
        maxValue={10}
        value={quantity}
        onChange={setQuantity}
      />
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Champ numérique à pas</h2>
      <NumberFieldDemo />
    </>
  );
}
