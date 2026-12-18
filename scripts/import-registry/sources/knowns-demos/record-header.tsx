import { RecordHeader } from "@/components/ui/knowns/blocks/crm/record-header";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[860px] rounded-xl bg-card p-6">
      <RecordHeader
        name="Aïcha Bello"
        role="Directrice des opérations"
        company="Atlantique Fret"
        image={face("Aicha")}
        stage={{ label: "Client", tone: "success" }}
        owner={{ name: "Koffi Mensah", src: face("Koffi") }}
        tags={["Entreprise", "Ambassadrice"]}
        email="aicha@atlantique-fret.example"
        phone="+229 01 90 00 00 00"
        onNote={() => {}}
        as="h2"
        facts={[
          { label: "Dernier échange", value: "il y a 2 jours" },
          { label: "Affaire ouverte", value: "12 800 €" },
          { label: "Origine", value: "Webinaire" },
        ]}
      />
    </div>
  );
}
