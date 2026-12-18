"use client";

/**
 * Stagger From Center demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import StaggerFromCenter from "@/registry/dahomey/smoothui/stagger-from-center";

const StaggerFromCenterDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <StaggerFromCenter className="font-bold text-4xl tracking-tight">
      Beautiful.
    </StaggerFromCenter>
    <StaggerFromCenter className="text-lg text-muted-foreground" delay={500}>
      Center-out reveal.
    </StaggerFromCenter>
  </div>
);

export default StaggerFromCenterDemo;
