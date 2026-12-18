"use client";

/**
 * Price Flow demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PriceFlow from "@/registry/dahomey/smoothui/price-flow";
import SmoothButton from "@/registry/dahomey/smoothui/smooth-button";
import { useState } from "react";

const PriceFlowDemo = () => {
  const [value, setValue] = useState(25);

  const handlePriceChange = () => {
    setValue(value === 25 ? 16 : 25);
  };

  return (
    <div className="flex flex-col items-center gap-8 p-8">
      <div className="text-center">
        <div className="font-bold text-6xl text-foreground">
          <PriceFlow value={value} />€
        </div>
      </div>

      <div className="flex gap-4">
        <SmoothButton onClick={handlePriceChange} type="button" variant="candy">
          Change Price
        </SmoothButton>
      </div>
    </div>
  );
};

export default PriceFlowDemo;
