import { SignalLines } from "@/components/ui/knowns/blocks/backgrounds/signal-lines";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <SignalLines focus="center" className="h-[520px] w-full" pulseColor="primary" intensity={1.5} mask="edges">
      <Stage title="Le trafic de vos agents" lead="Des pistes routées où passent des impulsions, comme des appels entre agents." />
    </SignalLines>
  );
}
