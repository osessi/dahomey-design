"use client";

/**
 * Code Diff Viewer demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CodeDiffViewer } from "@/registry/dahomey/elements/code-diff-viewer";

const oldCode = `function greet(name) {
  console.log("Hello, " + name);
}`;

const newCode = `function greet(name: string) {
  console.log(\`Hello, \${name}!\`);
  return name;
}`;

export default function CodeDiffViewerDemo() {
  return (
    <div className="w-full max-w-2xl p-4">
      <CodeDiffViewer
        oldCode={oldCode}
        newCode={newCode}
        language="typescript"
        mode="unified"
      />
    </div>
  );
}
