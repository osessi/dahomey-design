import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/dahomey/ui/table";
import type { ItemProp, ItemVariant } from "./item-docs";
import { VerifiedBadge } from "./verified-badge";

export function ItemSection({ id, title, sub, children }: { id: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="mt-[52px] mb-1.5 text-[22px] font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {sub && <p className="mb-4 text-muted-foreground">{sub}</p>}
      {children}
    </section>
  );
}

export function VariantList({ variants }: { variants: ItemVariant[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-xl bg-[var(--hair)] sm:grid-cols-2">
      {variants.map((v) => (
        <li key={v.name} className="flex flex-col gap-1 bg-surface-1 px-4 py-3.5">
          <code className="w-fit font-mono text-[12.5px] text-[var(--ink-1)]">
            {v.href ? (
              <Link href={v.href} className="underline decoration-border underline-offset-4 hover:decoration-foreground">
                {v.name}
              </Link>
            ) : (
              v.name
            )}
          </code>
          <span className="text-[13px] text-muted-foreground">{v.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function A11yList({ notes }: { notes: string[] }) {
  return (
    <ul className="grid gap-2.5 rounded-xl bg-surface-1 px-4 py-4">
      {notes.map((note) => (
        <li key={note} className="flex items-start gap-2.5 text-[13.5px]">
          <VerifiedBadge size={16} className="mt-[2px]" />
          <span>{note}</span>
        </li>
      ))}
    </ul>
  );
}

export function ApiTable({ props }: { props: ItemProp[] }) {
  const t = useTranslations("item");
  return (
    <div className="overflow-hidden rounded-xl bg-surface-1 px-2 py-1">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Prop</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>{t("default")}</TableHead>
            <TableHead className="min-w-[220px]">{t("description")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map((p) => (
            <TableRow key={p.prop}>
              <TableCell className="align-top font-mono text-[12.5px] whitespace-nowrap text-[var(--ink-1)]">{p.prop}</TableCell>
              <TableCell className="max-w-[260px] align-top font-mono text-[12px] whitespace-normal text-[var(--ink-3)]">{p.type}</TableCell>
              <TableCell className="align-top font-mono text-[12px] whitespace-nowrap text-muted-foreground">{p.default ?? "—"}</TableCell>
              <TableCell className="align-top text-[13px] whitespace-normal text-muted-foreground">{p.text}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
