"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `speaking` state. */
export function OrbSpeaking(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="speaking" />;
}
