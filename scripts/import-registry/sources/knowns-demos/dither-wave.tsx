import { DitherWave } from "@/components/ui/knowns/blocks/backgrounds/dither-wave";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DitherWave focus="center" className="h-[520px] w-full" level={0.55}>
      <Stage title="Une vague de trame" lead="Une bande de cellules tramées dont le bord ondule doucement." />
    </DitherWave>
  );
}
