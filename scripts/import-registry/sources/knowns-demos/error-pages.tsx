"use client";

import { NotFoundPage } from "@/components/ui/knowns/blocks/error/error-pages";
import { NoResults } from "@/components/ui/knowns/illustrations/empty-states";

export default function Demo() {
  return (
    <div className="w-[1000px] rounded-xl bg-background">
      <NotFoundPage
        art={<NoResults title={null} description={null} />}
        search={{ onSearch: () => {}, placeholder: "Rechercher dans la documentation" }}
        title="Page introuvable"
        description="Le lien est peut-être ancien, ou la page a changé de place."
        home={{ label: "Retour à l'accueil", href: "#" }}
        links={[
          { label: "Documentation", href: "#", description: "Guides et référence" },
          { label: "Composants", href: "#", description: "Le catalogue complet" },
          { label: "Nouveautés", href: "#", description: "Les dernières versions" },
        ]}
      />
    </div>
  );
}
