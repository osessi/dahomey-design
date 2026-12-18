import { FooterStatus } from "@/components/ui/knowns/blocks/marketing/footer-status";

const uptime = Array.from({ length: 30 }, (_, i) => ({ date: new Date(2026, 10, i + 5), status: (i === 9 ? "degraded" : i === 21 ? "down" : "up") as "up" | "degraded" | "down" }));

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FooterStatus
        brand="Dahomey"
        columns={[
          { title: "Produit", links: [{ label: "Tarifs", href: "#" }, { label: "Nouveautés", href: "#" }] },
          { title: "Ressources", links: [{ label: "Documentation", href: "#" }, { label: "État du service", href: "#" }] },
        ]}
        status={{ state: "operational", detail: "Mis à jour il y a 2 min", href: "#" }}
        uptime={uptime}
        uptimeLabel="API"
        copyright="© 2026 Dahomey"
      />
    </div>
  );
}
