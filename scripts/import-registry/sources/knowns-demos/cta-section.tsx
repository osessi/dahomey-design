import { CTASection } from "@/components/ui/knowns/blocks/marketing/cta-section";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <CTASection
        title="Essayez sur les dépenses du mois dernier"
        lead="Connectez un flux de cartes et voyez les reçus rapprochés en une dizaine de minutes. Sans carte bancaire."
        primary={{ label: "Essai de 14 jours", href: "#" }}
        secondary={{ label: "Parler à l'équipe", href: "#" }}
      />
    </div>
  );
}
