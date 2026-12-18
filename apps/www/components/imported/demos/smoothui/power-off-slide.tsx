"use client";

/**
 * Power Off Slide demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PowerOffSlide from "@/registry/dahomey/smoothui/power-off-slide";
import { useState } from "react";

const PowerOffSlideDemo = () => {
  const [_poweredOff, setPoweredOff] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4">
      <PowerOffSlide
        duration={1500}
        label="Slide to power off"
        onPowerOff={() => setPoweredOff(true)}
      />
    </div>
  );
};

export default PowerOffSlideDemo;
