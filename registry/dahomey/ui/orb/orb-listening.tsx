"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `listening` state. */
export function OrbListening(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="listening" />;
}
