import { Label } from "@/registry/dahomey/ui/label";
import { RadioGroup, RadioGroupItem } from "@/registry/dahomey/ui/radio-group";

const PLANS = [
  { value: "free", label: "Gratuit", hint: "Tous les composants, licence MIT" },
  { value: "team", label: "Équipe", hint: "Palettes partagées pour cinq personnes" },
  { value: "pro", label: "Pro", hint: "Blocs, pages et objets 3D" },
];

export default function RadioGroupDemo() {
  return (
    <RadioGroup aria-label="Formule" defaultValue="team" className="w-full max-w-xs">
      {PLANS.map((plan) => (
        <Label key={plan.value} className="items-start">
          <RadioGroupItem value={plan.value} className="mt-px" />
          <span className="grid gap-0.5">
            {plan.label}
            <span className="text-xs font-normal text-muted-foreground">{plan.hint}</span>
          </span>
        </Label>
      ))}
    </RadioGroup>
  );
}
