"use client";

/**
 * terminal demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Terminal from "@/registry/dahomey/eldoraui/terminal"

export default function TerminalDemo() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <Terminal
          command="npx shadcn@latest add 'https://example.com/r/terminal'"
          steps={[
            { text: "~ Project name", bold: true },
            { text: "| terminal-demo" },
            { text: "| cd terminal-demo" },
            { text: "~ Installing UI components", bold: true },
            { text: " | ✓ components/terminal" },
          ]}
          pulseInterval={100}
          showLocalhost={true}
          hostBarTitle="localhost:3000"
          hostMessage="New App Created!"
        />
      </div>
    </main>
  )
}
