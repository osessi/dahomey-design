import { Input } from "@/registry/dahomey/ui/input";
import { Label } from "@/registry/dahomey/ui/label";

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-xs gap-5">
      <div className="grid gap-2">
        <Label htmlFor="input-demo-email">E-mail</Label>
        <Input id="input-demo-email" type="email" placeholder="toi@example.com" autoComplete="email" />
        <p className="text-xs text-muted-foreground">Ton adresse ne sera jamais partagée.</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-handle">Identifiant</Label>
        <Input
          id="input-demo-handle"
          defaultValue="sessi"
          aria-invalid
          aria-describedby="input-demo-handle-error"
        />
        <p id="input-demo-handle-error" className="text-xs text-[color-mix(in_srgb,var(--destructive)_65%,var(--foreground))]">
          Cet identifiant est déjà pris.
        </p>
      </div>
    </div>
  );
}
