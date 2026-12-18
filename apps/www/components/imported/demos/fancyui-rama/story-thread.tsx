"use client";

/**
 * Récit qui défile de côté le long d'un fil demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StoryNode } from "@/registry/dahomey/fancyui-rama/story-thread/StoryNode";
import { StoryThread } from "@/registry/dahomey/fancyui-rama/story-thread/StoryThread";

const chapters = [
  { id: "debut", n: "01", title: "Là où tout commence", text: "Faites défiler : la page glisse de côté et le fil suit.", top: "80%" },
  { id: "metier", n: "02", title: "Apprendre le métier", text: "Chaque repère s'allume quand le fil l'atteint.", top: "56%" },
  { id: "livrer", n: "03", title: "Livrer", text: "Molette de côté, glisser, ou flèches du clavier.", top: "86%" },
  { id: "suite", n: "04", title: "Et ensuite", text: "Le bout du fil, pour l'instant.", top: "62%" },
];

export default function Preview() {
  return (
    <div className="absolute inset-0 p-6">
      <div className="h-full w-full overflow-y-auto rounded-xl bg-surface-1 text-foreground">
        <StoryThread layout="horizontal" ariaLabel="Une courte histoire">
          {chapters.map((chapter) => (
            <section key={chapter.id} className="relative h-full w-[520px] shrink-0 px-10 py-12">
              <p className="font-mono text-xs text-muted-foreground">( {chapter.n} )</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">{chapter.title}</h3>
              <p className="mt-2 max-w-[18rem] text-sm text-muted-foreground">{chapter.text}</p>
              <StoryNode id={chapter.id} className="absolute right-24" style={{ top: chapter.top }} />
            </section>
          ))}
        </StoryThread>
      </div>
    </div>
  );
}
