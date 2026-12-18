import { Contours } from "@/components/ui/knowns/blocks/backgrounds/contours";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <Contours focus="center" className="h-[520px] w-full">
      <Stage title="Un relief qui respire" lead="Des lignes de niveau sur un terrain qui monte et descend lentement." />
    </Contours>
  );
}
