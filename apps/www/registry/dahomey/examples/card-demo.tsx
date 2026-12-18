import { Badge } from "@/registry/dahomey/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/dahomey/ui/card";

const BARS = [38, 52, 44, 61, 57, 72, 68, 80, 76, 88, 84, 96];

export default function CardDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Installations ce mois-ci</CardTitle>
        <CardDescription>Tous éléments du registre confondus</CardDescription>
        <CardAction>
          <Badge variant="tonal">+18%</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <p className="text-3xl font-semibold tracking-tight tabular-nums">12 480</p>
        <div className="flex h-16 items-end gap-1" aria-hidden="true">
          {BARS.map((h, i) => (
            <span
              key={i}
              className={i === BARS.length - 1 ? "flex-1 rounded-[3px] bg-primary" : "flex-1 rounded-[3px] bg-[var(--surface-3,var(--accent))]"}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </CardContent>
      <CardFooter className="justify-between text-xs">
        <span>Mis à jour il y a 2 minutes</span>
        <span className="font-mono">v1.4</span>
      </CardFooter>
    </Card>
  );
}
