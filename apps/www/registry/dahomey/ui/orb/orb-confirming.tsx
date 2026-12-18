"use client";

import { Orb, type OrbProps } from "./orb";

/** The Ifa orb fixed on its `confirming` state. */
export function OrbConfirming(props: Omit<OrbProps, "state">) {
  return <Orb {...props} state="confirming" />;
}
