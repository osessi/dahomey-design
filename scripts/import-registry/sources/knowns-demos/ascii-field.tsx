import { AsciiField } from "@/components/ui/knowns/blocks/backgrounds/ascii-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <AsciiField focus="band" className="h-[520px] w-full" color="primary" intensity={1.4}>
      <Stage title="Des caractères qui suivent le pointeur" lead="Un champ de glyphes monospace qui se resserre autour de la main, puis se relâche." />
    </AsciiField>
  );
}
