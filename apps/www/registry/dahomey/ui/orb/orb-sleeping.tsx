"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `sleeping` state. */
export function OrbSleeping(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="sleeping" />;
}
