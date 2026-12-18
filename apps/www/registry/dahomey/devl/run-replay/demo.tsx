/**
 * Run Replay, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RunReplay } from "./run-replay";

export default function RunReplayDemo() {
  return (
    <RunReplay
      agentName="Renewal Scout"
      autoApproveAfter={12}
      runId="run_8f3k21"
      task="Find Q3 renewals at risk and draft outreach for each account owner."
    />
  );
}
