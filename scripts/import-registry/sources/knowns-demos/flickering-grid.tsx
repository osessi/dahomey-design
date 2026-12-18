import { FlickeringGrid } from "@/components/ui/knowns/blocks/backgrounds/flickering-grid";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <FlickeringGrid focus="center" className="h-[520px] w-full">
      <Stage title="Une grille qui scintille" lead="De petits carrés qui s'allument quelques-uns à la fois, sous un plafond bas." />
    </FlickeringGrid>
  );
}
