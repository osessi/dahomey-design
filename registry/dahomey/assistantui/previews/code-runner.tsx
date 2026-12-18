"use client";

/**
 * Code runner, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import {
  CodeRunner,
  type RunState,
} from "../elements/code-runner";

const CODE = `const queue = createMessageQueue(driver);
queue.enqueue("ajoute aussi une note de version");
console.log(queue.size);`;

const OUTPUT = ["1", "→ se vide quand l'exécution se termine"];

export function CodeRunnerDemo() {
  const [state, setState] = useState<RunState>("ok");

  useEffect(() => {
    if (state !== "running") return;
    const id = setTimeout(() => setState("ok"), 1400);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <CodeRunner
      language="typescript"
      code={CODE}
      state={state}
      output={state === "running" ? [] : OUTPUT}
      {...(state === "ok" ? { durationMs: 38 } : {})}
      onRun={() => setState("running")}
    />
  );
}
