import { DotRipple } from "@/components/ui/knowns/blocks/backgrounds/dot-ripple";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DotRipple focus="center" className="h-[520px] w-full">
      <Stage title="Deux ondes qui se croisent" lead="Une grille de points agitée par deux ondulations lentes ; le pointeur en ajoute une troisième." />
    </DotRipple>
  );
}
