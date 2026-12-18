import { Badge } from "@/registry/dahomey/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>Principal</Badge>
      <Badge variant="secondary">Secondaire</Badge>
      <Badge variant="tonal">Nouveau</Badge>
      <Badge variant="silver">Pro</Badge>
      <Badge variant="outline">Contour</Badge>
      <Badge variant="destructive">Obsolète</Badge>
      <Badge variant="ghost">Fantôme</Badge>
      <Badge variant="link" render={<a href="#changelog" />}>
        Journal des versions
      </Badge>
    </div>
  );
}
