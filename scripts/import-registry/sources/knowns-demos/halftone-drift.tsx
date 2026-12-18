import { HalftoneDrift } from "@/components/ui/knowns/blocks/backgrounds/halftone-drift";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <HalftoneDrift focus="center" className="h-[520px] w-full">
      <Stage title="Une trame qui dérive" lead="Une trame de demi-teintes inclinée dont les points grossissent et rétrécissent." />
    </HalftoneDrift>
  );
}
