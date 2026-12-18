"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `thinking` state. */
export function OrbThinking(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="thinking" />;
}
