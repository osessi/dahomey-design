import { PerspectiveGrid } from "@/components/ui/knowns/blocks/backgrounds/perspective-grid";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <PerspectiveGrid focus="center" className="h-[520px] w-full">
      <Stage title="Un sol qui file vers l'horizon" lead="Une grille en perspective qui avance vers vous et s'efface au loin." />
    </PerspectiveGrid>
  );
}
