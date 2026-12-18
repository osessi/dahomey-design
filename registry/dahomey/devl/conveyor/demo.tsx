/**
 * Conveyor, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Conveyor } from "./conveyor";

const jobNames = [
  "Summarize ticket #2291",
  "Tag product photos",
  "Transcribe standup.m4a",
  "Extract invoice · Lumen Co",
  "Embed handbook ch. 4",
  "Translate release notes",
  "Draft reply to Orbit Labs",
];

export default function ConveyorDemo() {
  return <Conveyor jobNames={jobNames} title="Agent jobs" />;
}
