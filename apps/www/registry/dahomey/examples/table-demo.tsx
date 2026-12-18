import { Badge } from "@/registry/dahomey/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/dahomey/ui/table";

const ROWS = [
  { name: "Button", category: "Formulaires", status: "Stable", installs: 4210 },
  { name: "Tabs", category: "Affichage", status: "Nouveau", installs: 1864 },
  { name: "Fa Loader", category: "Signature", status: "Nouveau", installs: 1532 },
  { name: "Ancien select", category: "Formulaires", status: "Obsolète", installs: 96 },
] as const;

const STATUS = { Stable: "secondary", Nouveau: "tonal", Obsolète: "destructive" } as const;
const total = ROWS.reduce((sum, row) => sum + row.installs, 0);

export default function TableDemo() {
  return (
    <Table className="max-w-xl">
      <TableCaption>Installations des 30 derniers jours.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Composant</TableHead>
          <TableHead>Catégorie</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead className="text-right">Installations</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.name}>
            <TableCell className="font-medium">{row.name}</TableCell>
            <TableCell className="text-muted-foreground">{row.category}</TableCell>
            <TableCell>
              <Badge variant={STATUS[row.status]}>{row.status}</Badge>
            </TableCell>
            <TableCell className="text-right">{row.installs.toLocaleString("fr-FR")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">{total.toLocaleString("fr-FR")}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
