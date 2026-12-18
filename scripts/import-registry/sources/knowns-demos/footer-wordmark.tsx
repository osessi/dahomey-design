import { FooterWordmark } from "@/components/ui/knowns/blocks/marketing/footer-wordmark";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FooterWordmark
        word="Dahomey"
        tagline="Un logiciel calme pour des équipes animées."
        links={[{ label: "Tarifs", href: "#" }, { label: "Documentation", href: "#" }, { label: "Contact", href: "#" }]}
        copyright="© 2026 Dahomey"
        legal={[{ label: "Confidentialité", href: "#" }, { label: "Conditions", href: "#" }]}
      />
    </div>
  );
}
