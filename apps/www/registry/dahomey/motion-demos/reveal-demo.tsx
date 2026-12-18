import { Reveal } from "@/components/dahomey/motion/reveal";

const TILES = [
  { direction: "up", label: "Du bas", note: "up" },
  { direction: "left", label: "Du côté", note: "left" },
  { direction: "none", label: "Sur place", note: "none + blur" },
] as const;

export default function RevealDemo() {
  return (
    <div className="grid w-full max-w-[520px] grid-cols-3 gap-2.5">
      {TILES.map((tile, i) => (
        <Reveal key={tile.direction} direction={tile.direction} blur={tile.direction === "none"} delay={i * 0.12} distance={20}>
          <div className="grid aspect-[4/5] content-between rounded-xl bg-muted p-3.5">
            <span className="font-mono text-[11px] text-muted-foreground">0{i + 1}</span>
            <div>
              <p className="text-sm font-medium">{tile.label}</p>
              <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">{tile.note}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
