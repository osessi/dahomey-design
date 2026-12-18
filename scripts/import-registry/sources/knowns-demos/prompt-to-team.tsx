import { FileText, PenLine, Search } from "lucide-react";
import { PromptToTeam } from "@/components/ui/knowns/illustrations/prompt-to-team";

export default function Demo() {
  return (
    <div className="w-[620px] rounded-xl bg-card p-6">
      <PromptToTeam
        prompt="Pourquoi les clients résilient-ils après le deuxième mois ?"
        team={[
          { role: "Chercheuse", tools: ["Recherche web"], icon: <Search /> },
          { role: "Analyste", tools: ["Base SQL"], icon: <FileText /> },
          { role: "Rédacteur", tools: ["Documents"], icon: <PenLine /> },
        ]}
      />
    </div>
  );
}
