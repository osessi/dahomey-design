"use client";

/**
 * Appel d'outil demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ToolCall,
  ToolCallCode,
  ToolCallPanel,
  ToolCallSection,
  ToolCallTrigger,
} from "@/registry/dahomey/vipui/ui/tool-call";

function ToolCallDemo() {
  return (
    <ToolCall defaultExpanded className="w-full max-w-lg">
      <ToolCallTrigger
        name="search_docs"
        status="complete"
        summary="Found the disclosure guide"
      />
      <ToolCallPanel>
        <ToolCallSection label="Input">
          <ToolCallCode>{`{ "query": "disclosure expansion" }`}</ToolCallCode>
        </ToolCallSection>
        <ToolCallSection label="Output">
          <p>Disclosure supports controlled and default expanded state.</p>
        </ToolCallSection>
      </ToolCallPanel>
    </ToolCall>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Appel d'outil</h2>
      <ToolCallDemo />
    </>
  );
}
