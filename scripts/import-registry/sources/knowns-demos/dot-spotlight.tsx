import { DotSpotlight } from "@/components/ui/knowns/blocks/backgrounds/dot-spotlight";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DotSpotlight focus="center" className="h-[520px] w-full" color="primary" rest={{ x: 26, y: 38 }} radius={360} intensity={1.4}>
      <Stage title="Un projecteur sur la grille" lead="Une grille de points discrète qu'une lumière douce soulève sous le pointeur." />
    </DotSpotlight>
  );
}
