import { AvatarDu } from "@/registry/dahomey/ui/avatar-du";

const PEOPLE = ["Sêssi Kakpo", "Ayaba Hangbè", "Kpengla Adandozan", "Nan Tasi", "Gbèhanzin", "Zinsou"];

export default function AvatarDuDemo() {
  return (
    <div className="grid justify-items-center gap-8">
      <div className="flex items-end gap-4">
        <AvatarDu seed="Sêssi Kakpo" size="sm" />
        <AvatarDu seed="Sêssi Kakpo" size="md" />
        <AvatarDu seed="Sêssi Kakpo" size="lg" />
        <AvatarDu seed="Sêssi Kakpo" size="xl" />
      </div>
      <ul className="flex flex-wrap justify-center gap-3">
        {PEOPLE.map((name) => (
          <li key={name} className="flex items-center gap-2.5 rounded-lg bg-[var(--surface-1,var(--card))] py-1.5 pr-3.5 pl-1.5 text-sm">
            <AvatarDu seed={name} size="sm" alt="" />
            {name}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <AvatarDu seed="Ayaba Hangbè" initials />
        <AvatarDu seed="Nan Tasi" initials />
        <AvatarDu seed="bonjour@example.com" />
      </div>
    </div>
  );
}
