import { AnimatedList } from "@/components/dahomey/motion/animated-list";

const EVENTS = [
  { id: "deploy", title: "Déploiement terminé", meta: "main · 42 s", tone: "bg-brand-3" },
  { id: "comment", title: "Nouveau commentaire", meta: "Page d'accueil", tone: "bg-brand-2" },
  { id: "member", title: "Un membre a rejoint l'équipe", meta: "Espace Design", tone: "bg-muted-foreground" },
  { id: "payment", title: "Paiement reçu", meta: "Facture 0042", tone: "bg-primary" },
  { id: "backup", title: "Sauvegarde effectuée", meta: "Chaque nuit à 2 h", tone: "bg-brand-3" },
];

export default function AnimatedListDemo() {
  return (
    <AnimatedList interval={1200} max={4} label="Activité" className="w-full max-w-[340px]">
      {EVENTS.map((event) => (
        <div key={event.id} className="flex items-center gap-3 rounded-xl bg-muted px-3.5 py-3">
          <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${event.tone}`} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{event.title}</span>
            <span className="block truncate text-xs text-muted-foreground">{event.meta}</span>
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">maintenant</span>
        </div>
      ))}
    </AnimatedList>
  );
}
