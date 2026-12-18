import { GridPattern } from "@/components/ui/knowns/blocks/backgrounds/grid-pattern";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <GridPattern focus="center" className="h-[520px] w-full">
      <Stage title="Une grille au trait" lead="Un quadrillage fin dont quelques cases allumées échangent leur place." />
    </GridPattern>
  );
}
