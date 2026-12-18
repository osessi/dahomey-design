import { Kbd, KbdGroup } from "@/registry/dahomey/ui/kbd";

const SHORTCUTS = [
  { label: "Chercher un composant", keys: ["⌘", "K"] },
  { label: "Copier la commande d'installation", keys: ["⌘", "⇧", "C"] },
  { label: "Changer de thème", keys: ["T"] },
  { label: "Fermer", keys: ["Échap"] },
];

export default function KbdDemo() {
  return (
    <dl className="grid w-full max-w-xs gap-3 text-sm">
      {SHORTCUTS.map((s) => (
        <div key={s.label} className="flex items-center justify-between gap-6">
          <dt className="text-muted-foreground">{s.label}</dt>
          <dd>
            <KbdGroup>
              {s.keys.map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  );
}
