import { CubeField } from "@/components/ui/knowns/blocks/backgrounds/cube-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <CubeField focus="center" className="h-[520px] w-full">
      <Stage title="Des cubes qui se lèvent au passage" lead="Une trame de petits cubes ombrés, soulevés par le pointeur, puis reposés." />
    </CubeField>
  );
}
