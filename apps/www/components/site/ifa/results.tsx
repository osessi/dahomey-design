"use client";

import type { CSSProperties } from "react";
import { installAllCommand, installCommand } from "@/lib/ifa/answer";
import type { IfaAnswer, Suggestion } from "@/lib/ifa/library";
import { buttonVariants } from "@/registry/dahomey/ui/button";
import { cn } from "@/lib/utils";
import { Icon } from "../item-icons";
import { SilverBadge } from "../nav-item";
import { CopyCommand } from "./copy-command";
import { MiniPreview } from "./mini-preview";

/** Ifa's answer: its sentence, then a card per suggestion, with « Tout copier » when there are several. */
export function IfaResults({ answer }: { answer: IfaAnswer }) {
  const { results, pack } = answer;
  return (
    <div className="grid gap-2.5">
      <p className="dh-ifa-in text-[13px] text-muted-foreground">{answer.text}</p>
      {results.length > 1 && (
        <div
          className="dh-ifa-in flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface-2 py-1.5 pr-1.5 pl-3"
          data-testid="ifa-pack"
        >
          <span className="min-w-0 text-[13px]">
            <span className="font-medium">{pack?.title ?? "Toute la sélection"}</span>
            <span className="text-muted-foreground"> · {results.length} éléments</span>
          </span>
          <CopyCommand
            command={installAllCommand(results.map((r) => r.name))}
            label={`Tout copier : une commande pour installer les ${results.length} éléments`}
            variant="primary"
          >
            Tout copier
          </CopyCommand>
        </div>
      )}
      {results.length > 0 && (
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2" aria-label="Éléments trouvés">
          {results.map((s, i) => (
            <ResultCard key={s.key} suggestion={s} index={i} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ResultCard({ suggestion: s, index }: { suggestion: Suggestion; index: number }) {
  return (
    <li
      className="dh-ifa-in grid min-w-0 content-start gap-2 rounded-[10px] bg-surface-2 p-1.5"
      style={{ "--dh-ifa-k": index + 1 } as CSSProperties}
      data-testid="ifa-card"
      data-kind={s.kind}
      data-name={s.name}
    >
      <MiniPreview suggestion={s} />
      <div className="flex min-w-0 items-start gap-2 px-1.5">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium">{s.title}</h3>
          <p className="truncate text-[12px] text-muted-foreground">{s.category}</p>
        </div>
        {s.pro && <SilverBadge kind="pro" />}
      </div>
      <div className="flex gap-1.5 px-1 pb-1">
        <a
          href={s.href}
          target="_blank"
          rel="noopener"
          aria-label={`Ouvrir ${s.title} dans un nouvel onglet`}
          className={cn(buttonVariants({ variant: "soft", size: "xs" }), "h-7 flex-1 gap-1.5 px-2.5 text-[12px]")}
        >
          <Icon name="external" className="size-3.5" />
          Ouvrir
        </a>
        <CopyCommand command={installCommand(s.name)} label={`Copier la commande d'installation de ${s.title}`} className="flex-1">
          Copier
        </CopyCommand>
      </div>
    </li>
  );
}
