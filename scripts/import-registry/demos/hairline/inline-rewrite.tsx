// Dahomey demo: three real versions of one sentence.
import { InlineRewrite } from "@/registry/dahomey/hairline/inline-rewrite";
import "./_sounds";

export default function Demo() {
  return (
    <div className="w-[480px] max-w-full">
      <InlineRewrite
        label="Longueur"
        defaultValue={1}
        versions={[
          { label: "Plus court", text: "Ganvié est un village bâti sur le lac Nokoué." },
          { label: "Original", text: "Ganvié est un village lacustre du Bénin, bâti sur pilotis au milieu du lac Nokoué, où l'on circule en pirogue." },
          { label: "Plus long", text: "Ganvié est un village lacustre du Bénin, bâti sur pilotis au milieu du lac Nokoué. On y circule en pirogue d'une maison à l'autre, et le marché flottant s'y tient chaque matin entre les embarcations." },
        ]}
      />
    </div>
  );
}
