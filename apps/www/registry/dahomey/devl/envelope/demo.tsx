/**
 * Envelope, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Envelope } from "./envelope";

export default function EnvelopeDemo() {
  return (
    <Envelope
      from="— Ines & the Northwind team"
      hue="rose"
      message="Join us for the Northwind launch on Friday at 6 pm, down at the old boathouse."
      monogram="N"
      title="You're invited"
    />
  );
}
