"use client";

/**
 * Suggestion d'IA sur un passage demo, from Quill (https://www.quilldesignsystem.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Craftwell, https://www.quilldesignsystem.com.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { AiPopover } from "@/registry/dahomey/quill/ai-popover";
import { PopoverPortalContainer } from "@/registry/dahomey/quill/ui/popover";

// Quill's « Suggestion » story in French: the highlighted passage opens the AI's rewrite, shown open inside the frame.
export default function Preview() {
  const [frame, setFrame] = React.useState<HTMLDivElement | null>(null);
  const [text, setText] = React.useState(
    "Les inscriptions ont dépassé l'objectif en juillet et en août mais l'ont manqué de douze pour cent en septembre, sans doute à cause de la nouvelle page des tarifs.",
  );
  const [open, setOpen] = React.useState(true);
  const suggestion = "Inscriptions au-dessus de l'objectif en juillet et août, 12 % en dessous en septembre, sans doute à cause de la page des tarifs.";
  return (
    <div ref={setFrame} className="relative h-[400px] w-[460px] px-6 pt-10 text-sm leading-relaxed text-foreground">
      <PopoverPortalContainer.Provider value={frame}>
        <p>
          Le trimestre se termine en avance.{" "}
          {frame ? (
            <AiPopover
              title="Réécriture : plus court"
              suggestion={suggestion}
              open={open}
              onOpenChange={setOpen}
              onReplace={() => setText(suggestion)}
              onRetry={() => {}}
            >
              <mark className="rounded-[3px] bg-primary/15 px-0.5 text-foreground">{text}</mark>
            </AiPopover>
          ) : (
            <mark className="rounded-[3px] bg-primary/15 px-0.5 text-foreground">{text}</mark>
          )}{" "}
          Point d&apos;étape en octobre.
        </p>
      </PopoverPortalContainer.Provider>
    </div>
  );
}
