"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `consulting` state. */
export function OrbConsulting(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="consulting" />;
}
