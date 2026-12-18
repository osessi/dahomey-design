import { Label } from "@/registry/dahomey/ui/label";
import { Switch } from "@/registry/dahomey/ui/switch";

export default function SwitchDemo() {
  return (
    <div className="grid gap-4">
      <Label>
        <Switch defaultChecked /> Mises à jour automatiques
      </Label>
      <Label>
        <Switch /> Sons de l’interface
      </Label>
      <Label>
        <Switch size="sm" defaultChecked /> Compact (sm)
      </Label>
      <Label>
        <Switch disabled /> Géré par ton organisation
      </Label>
    </div>
  );
}
