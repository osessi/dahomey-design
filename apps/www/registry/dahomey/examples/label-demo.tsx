import { Checkbox } from "@/registry/dahomey/ui/checkbox";
import { Input } from "@/registry/dahomey/ui/input";
import { Label } from "@/registry/dahomey/ui/label";

export default function LabelDemo() {
  return (
    <div className="grid w-full max-w-xs gap-5">
      <div className="grid gap-2">
        <Label htmlFor="label-demo-name">Nom complet</Label>
        <Input id="label-demo-name" placeholder="Sêssi Kakpo" />
      </div>
      <Label>
        <Checkbox defaultChecked /> Se souvenir de moi
      </Label>
    </div>
  );
}
