"use client";

import * as React from "react";
import { ScrollProgress } from "@/components/dahomey/motion/scroll-progress";

const PARAGRAPHS = [
  ["Rapide", "Un survol répond en moins de deux cents millisecondes. Au-delà, l'interface semble hésiter."],
  ["Physique", "Ce qui arrive ralentit en se posant ; ce qui part accélère en s'éloignant. Rien ne démarre ni ne s'arrête d'un coup."],
  ["Réversible", "Une animation interrompue revient en douceur à son état de repos, au lieu de sauter."],
  ["Discret", "Pas de pulsation permanente ni de rebond gratuit : le mouvement sert la lecture."],
  ["Respectueux", "Quand le système demande moins de mouvement, tout s'affiche à sa place, sans détour."],
];

export default function ScrollProgressDemo() {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <div className="relative h-[228px] w-full max-w-[440px] overflow-hidden rounded-xl bg-muted">
      <ScrollProgress container={box} label="Progression dans l'article" />
      <ScrollProgress container={box} variant="ruler" height={150} label="Progression, en pourcentage" />
      <div ref={box} tabIndex={0} aria-label="Article" className="h-full overflow-y-auto py-5 pr-16 pl-5 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Fais défiler</p>
        <p className="mt-1 text-lg font-semibold tracking-[-0.02em]">Cinq règles du mouvement</p>
        {PARAGRAPHS.map(([title, text]) => (
          <section key={title} className="mt-5">
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
        <div className="h-24" />
      </div>
    </div>
  );
}
