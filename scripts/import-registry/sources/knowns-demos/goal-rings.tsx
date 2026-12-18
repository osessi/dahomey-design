import { GoalRings } from "@/components/ui/knowns/blocks/analytics/goal-rings";

export default function Demo() {
  return (
    <div className="w-[420px]">
      <GoalRings
        title="Objectifs de l'équipe"
        description="Mardi 17 novembre"
        centerLabel="Global"
        goals={[
          { label: "Relectures", value: 420, goal: 600, unit: "exécutions" },
          { label: "Évaluations", value: 45, goal: 30, unit: "min" },
          { label: "Déploiements", value: 11, goal: 12, unit: "déploiements" },
        ]}
      />
    </div>
  );
}
