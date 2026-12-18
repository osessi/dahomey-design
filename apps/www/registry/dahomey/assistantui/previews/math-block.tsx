"use client";

/**
 * Math, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Frac,
  MathBlock,
  Sub,
  Sup,
} from "../elements/math-block";
import { useStoryPhases } from "./hooks/use-demo";

const PHASES = [900, 900, 0] as const;

export function MathBlockDemo() {
  const { phase } = useStoryPhases(PHASES);

  const steps = [
    {
      expression: (
        <>
          p(x) ={" "}
          <Frac
            over={<>1</>}
            under={
              <>
                1 + e<Sup>−x</Sup>
              </>
            }
          />
        </>
      ),
      note: "la logistique",
    },
    {
      expression: <>p′(x) = p(x)·(1 − p(x))</>,
      note: "sa dérivée",
    },
    {
      expression: (
        <>
          max<Sub>x</Sub> p′(x) = 0.25 at x = 0
        </>
      ),
      note: "pente maximale au milieu",
    },
  ];

  return (
    <MathBlock
      label="dérivation"
      steps={steps}
      visibleSteps={Math.min(phase + 1, steps.length)}
    />
  );
}
