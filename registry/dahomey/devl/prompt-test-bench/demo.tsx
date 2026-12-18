/**
 * Prompt Test Bench, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PromptTestBench } from "./prompt-test-bench";

export default function PromptTestBenchDemo() {
  return <PromptTestBench defaultPrompt="refund-reply" threshold={0.8} workspace="Lumen Labs" />;
}
