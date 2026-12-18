// The usage example of affectUI's docs for Smart Recommendation (options from the docs).
import { SmartRecommendation, type Recommendation } from "@/registry/dahomey/affectui/smart-recommendation";

const options: Recommendation[] = [
  { id: "incremental", label: "Incremental sync", reason: "Only 4% of rows changed.", signal: 3 },
  { id: "full", label: "Full refresh", reason: "Rebuilds every table.", signal: 1 },
];

export default function SmartRecommendationPreview() {
  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <SmartRecommendation options={options} />
    </div>
  );
}
