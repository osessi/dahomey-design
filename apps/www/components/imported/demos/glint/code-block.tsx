"use client";

/**
 * Code Block demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CodeBlock } from "@/registry/dahomey/glint/code-block";

const sample = `import { useState } from "react";

// Count clicks and celebrate every tenth one.
export function Counter({ step = 1 }: { step?: number }) {
  const [count, setCount] = useState(0);
  const party = count > 0 && count % 10 === 0;

  return (
    <button className="btn" onClick={() => setCount(count + step)}>
      {party ? "Party!" : "Clicked"} {count} times
    </button>
  );
}`;

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-full max-w-2xl px-4">
      <CodeBlock code={sample} {...p} />
    </div>
  );
}
