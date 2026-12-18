"use client";

/**
 * Error Boundary UI demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ErrorBoundaryUi } from "@/registry/dahomey/elements/error-boundary-ui";

const sampleError = new Error(
  "Cannot read properties of undefined (reading 'map')",
);
sampleError.stack = `TypeError: Cannot read properties of undefined (reading 'map')
    at UserList (src/components/UserList.tsx:15:23)
    at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:14985:18)
    at mountIndeterminateComponent (node_modules/react-dom/cjs/react-dom.development.js:17811:13)`;

export default function ErrorBoundaryUiDemo() {
  return (
    <div className="w-full max-w-2xl p-4">
      <ErrorBoundaryUi
        error={sampleError}
        resetError={() => console.log("Reset clicked")}
        isDev={true}
      />
    </div>
  );
}
