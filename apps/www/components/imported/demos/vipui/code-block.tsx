"use client";

/**
 * Bloc de code demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CodeBlock, CodeBlockActions, CodeBlockBody, CodeBlockHeader, CodeBlockTitle } from "@/registry/dahomey/vipui/ui/code-block";

const CODE = [
  "export function formatPrice(amount: number, currency = \"XOF\") {",
  "  return new Intl.NumberFormat(\"fr-FR\", { style: \"currency\", currency }).format(amount);",
  "}",
].join("\n");

function CodeBlockDemo() {
  return (
    <CodeBlock code={CODE} language="tsx" className="w-full max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>price.ts</CodeBlockTitle>
        <CodeBlockActions />
      </CodeBlockHeader>
      <CodeBlockBody />
    </CodeBlock>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Bloc de code</h2>
      <CodeBlockDemo />
    </>
  );
}
