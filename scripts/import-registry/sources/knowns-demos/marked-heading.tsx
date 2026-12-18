import { MarkedHeading } from "@/components/ui/knowns/marked-heading";

export default function Demo() {
  return (
    <div className="grid w-[560px] gap-3">
      <MarkedHeading>{"Déplacez [n'importe quelle fenêtre]{select}"}</MarkedHeading>
      <MarkedHeading>{"Calez-la sur [une moitié]{highlight}"}</MarkedHeading>
      <MarkedHeading>{"Annulez avec [une touche]{accent}"}</MarkedHeading>
      <MarkedHeading>{"Ne [perdez plus un onglet]{scribble}"}</MarkedHeading>
    </div>
  );
}
