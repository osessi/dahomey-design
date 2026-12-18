"use client";

import { AnswerPad } from "@/components/ui/knowns/answer-pad/answer-pad";

export default function Demo() {
  return (
    <div className="w-[380px] rounded-[28px] bg-card p-4">
      <AnswerPad
        secondsLeft={18}
        onSubmit={() => {}}
        question={{
          id: "q1",
          kind: "single",
          prompt: "Quelle ville est la capitale du Bénin ?",
          choices: [
            { id: "a", label: "Cotonou" },
            { id: "b", label: "Porto-Novo" },
            { id: "c", label: "Parakou" },
            { id: "d", label: "Abomey" },
          ],
          answer: ["b"],
        }}
      />
    </div>
  );
}
