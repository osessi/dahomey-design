// Dahomey demo: the inline sheet, so the card shows it (the dialog variant opens on « ? »).
import { ShortcutSheet } from "@/registry/dahomey/hairline/shortcut-sheet";
import "./_sounds";

export default function Demo() {
  return (
    <div className="w-[480px] max-w-full">
      <ShortcutSheet
        variant="inline"
        groups={[
          { title: "Général", items: [{ id: "cmd", label: "Ouvrir le menu de commandes", keys: "mod+k" }, { id: "inbox", label: "Aller à la boîte de réception", keys: "g then i" }] },
          { title: "Édition", items: [{ id: "undo", label: "Annuler", keys: "mod+z" }, { id: "save", label: "Enregistrer", keys: "mod+s" }] },
        ]}
      />
    </div>
  );
}
