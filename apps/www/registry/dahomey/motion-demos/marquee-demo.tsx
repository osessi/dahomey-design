import { Marquee } from "@/components/dahomey/motion/marquee";

const DU = ["Gbe", "Yeku", "Woli", "Di", "Loso", "Winlin", "Abla", "Akla", "Guda", "Sa", "Ka", "Trukpin", "Tula", "Lete", "Tché", "Fu"];

export default function MarqueeDemo() {
  return (
    <div className="grid w-full gap-2.5">
      <Marquee label="Les seize signes principaux du Fa" speed={36}>
        {DU.map((name) => (
          <span key={name} className="rounded-full bg-muted px-3.5 py-1.5 text-sm font-medium whitespace-nowrap">
            {name}
          </span>
        ))}
      </Marquee>
      <Marquee reverse speed={28} label="Leurs noms complets">
        {DU.map((name, i) => (
          <span key={name} className="font-mono text-[11px] tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase">
            {String(i + 1).padStart(2, "0")} · {name}-Medji
          </span>
        ))}
      </Marquee>
    </div>
  );
}
