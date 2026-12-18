/**
 * Swarm, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Swarm } from "./swarm";

export default function SwarmDemo() {
  return <Swarm tasks={60} title="Re-embed help center" workers={8} />;
}
