import { FaqSection } from "@/components/ui/knowns/blocks/marketing/faq-section";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FaqSection
        idPrefix="faq-demo-"
        lead="Formules, modèles et hébergement de vos données."
        items={[
          { id: "remboursement", category: "Formules", question: "Puis-je être remboursé ?", answer: "Dans les 14 jours suivant l'achat, quelle qu'en soit la raison." },
          { id: "sieges", category: "Formules", question: "Comment sont comptés les sièges ?", answer: "Un siège par personne qui se connecte au moins une fois dans le mois." },
          { id: "donnees", category: "Données", question: "Où sont hébergées mes données ?", answer: "En Europe, chiffrées au repos et en transit." },
          { id: "modeles", category: "Modèles", question: "Puis-je utiliser mon propre modèle ?", answer: "Oui, avec votre clé ; les exécutions restent tracées de la même façon." },
        ]}
        contact={{ action: { label: "Nous écrire", href: "#" } }}
      />
    </div>
  );
}
