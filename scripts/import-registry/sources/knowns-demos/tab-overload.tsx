import { TabOverload } from "@/components/ui/knowns/illustrations/tab-overload";

export default function Demo() {
  return (
    <div className="w-[480px] rounded-xl bg-card p-4">
      <TabOverload windows={["Docs", "Messagerie", "Tableau", "Journaux"]} color="primary" />
    </div>
  );
}
