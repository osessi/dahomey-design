import { RainField } from "@/components/ui/knowns/blocks/backgrounds/rain-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <RainField focus="center" className="h-[520px] w-full">
      <Stage title="Une pluie de lumière fine" lead="Des traits qui tombent à des vitesses différentes derrière une trame de points." />
    </RainField>
  );
}
