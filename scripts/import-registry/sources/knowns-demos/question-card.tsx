"use client";

import { QuestionCard } from "@/components/ui/knowns/question-card/question-card";
import type { QuizQuestion } from "@/lib/knowns/quiz";

const question: QuizQuestion = {
  id: "boucle",
  kind: "single",
  prompt: "Que fait un agent en premier dans sa boucle ?",
  choices: [
    { id: "a", label: "Il lit la tâche et ce qu'il sait déjà" },
    { id: "b", label: "Il écrit la réponse finale" },
    { id: "c", label: "Il demande l'accord d'une personne" },
  ],
  answer: ["a"],
  explanation: "Il regarde la tâche et son contexte avant de choisir un outil.",
};

export default function Demo() {
  return (
    <div className="w-[520px]">
      <QuestionCard question={question} onSubmit={() => {}} />
    </div>
  );
}
