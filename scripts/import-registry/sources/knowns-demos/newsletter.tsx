import { Newsletter } from "@/components/ui/knowns/blocks/marketing/newsletter";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <Newsletter title="Les notes de fin de mois" text="Ce qui a changé, et une astuce pour clôturer plus vite." variant="card" submitLabel="S'abonner" placeholder="vous@exemple.com" meta="Un mardi sur deux" onSubscribe={async () => undefined} />
    </div>
  );
}
