"use client";

import { FeatureTrio } from "@/components/ui/knowns/blocks/marketing/feature-trio";
import { AgentLoader } from "@/components/ui/knowns/agent-loader/agent-loader";
import { ShimmerText } from "@/components/ui/knowns/text-animation/shimmer-text";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FeatureTrio
        title="Un seul endroit pour le travail de vos agents"
        cards={[
          { mark: "Collaborer", lead: "Vos agents écrivent à côté de vous.", text: "Chacun a un nom et un curseur.", visual: <div className="grid gap-2 p-4"><AgentLoader phase="write" label="Rédaction" /><AgentLoader phase="read" label="Relecture" /></div> },
          { mark: "Surveiller", lead: "Sachez quand une exécution ralentit.", text: "La disponibilité est à côté du travail.", visual: <div className="p-4"><AgentLoader phase="wait" label="En attente de votre accord" /></div> },
          { mark: "Demander", lead: "Posez la question simplement.", text: "La réponse montre sa trace.", visual: <div className="p-4 text-sm"><ShimmerText text="Recherche dans la documentation…" /></div> },
        ]}
      />
    </div>
  );
}
