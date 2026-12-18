import { Label } from "@/registry/dahomey/ui/label";
import { Textarea } from "@/registry/dahomey/ui/textarea";

export default function TextareaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-demo">Message</Label>
      <Textarea id="textarea-demo" placeholder="Parle-nous de ton projet. Le champ s'agrandit à mesure que tu écris." />
    </div>
  );
}
