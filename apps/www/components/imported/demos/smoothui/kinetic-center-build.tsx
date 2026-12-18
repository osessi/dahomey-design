"use client";

/**
 * Kinetic Center Build demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import KineticCenterBuild from "@/registry/dahomey/smoothui/kinetic-center-build";

const KineticCenterBuildDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <KineticCenterBuild
      className="font-bold text-4xl tracking-tight"
      phrases={["Words push left", "Type locks center", "Build the line"]}
    />
  </div>
);

export default KineticCenterBuildDemo;
