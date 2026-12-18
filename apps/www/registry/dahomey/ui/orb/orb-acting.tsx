"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `acting` state. */
export function OrbActing(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="acting" />;
}
