import { NodeField } from "@/components/ui/knowns/blocks/backgrounds/node-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <NodeField focus="center" className="h-[520px] w-full" density="high" intensity={1.5}>
      <Stage title="Des nœuds qui se relient" lead="Des points qui dérivent et se lient d'un trait quand ils se rapprochent." />
    </NodeField>
  );
}
