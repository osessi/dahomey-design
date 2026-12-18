import { PriorityBars } from "@/components/ui/knowns/priority-bars";

const ROWS = [
  { p: "urgent", label: "Urgente", title: "Paiements refusés en production" },
  { p: "high", label: "Haute", title: "Course entre panier et paiement" },
  { p: "medium", label: "Moyenne", title: "Doublon d'envoi des reçus" },
  { p: "low", label: "Basse", title: "Page tarifs en anglais" },
] as const;

export default function Demo() {
  return (
    <ul className="grid w-[460px] gap-1 rounded-xl bg-card p-2 text-sm">
      {ROWS.map((r) => (
        <li key={r.p} className="flex items-center gap-3 rounded-md px-2 py-2">
          <PriorityBars priority={r.p} label={false} />
          <span className="w-20 text-muted-foreground">{r.label}</span>
          <span className="min-w-0 flex-1 truncate">{r.title}</span>
        </li>
      ))}
    </ul>
  );
}
