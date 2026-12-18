import { LogoCloud } from "@/components/ui/knowns/blocks/marketing/logo-cloud";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <LogoCloud title="Ils font confiance à nos agents" logos={[{ name: "Atlantique Fret" }, { name: "Ganvié Tours" }, { name: "Coton Bénin" }, { name: "Banque du Golfe" }, { name: "Porto-Novo Imprim" }, { name: "Marché Dantokpa" }]} />
    </div>
  );
}
