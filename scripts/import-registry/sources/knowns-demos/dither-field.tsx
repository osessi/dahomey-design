import { DitherField } from "@/components/ui/knowns/blocks/backgrounds/dither-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DitherField focus="center" className="h-[520px] w-full" color="primary" shape="waves">
      <Stage title="Une lumière en points tramés" lead="Une source douce rendue en trame ordonnée, nette à toutes les tailles." />
    </DitherField>
  );
}
