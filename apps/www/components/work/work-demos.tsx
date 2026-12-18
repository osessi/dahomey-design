"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Amount } from "@/registry/dahomey/ui/work/amount";
import { CurrencyInput } from "@/registry/dahomey/ui/work/currency-input";
import { InvoiceEditor } from "@/registry/dahomey/ui/work/invoice-editor";
import { InvoicePdfButton } from "@/registry/dahomey/ui/work/invoice-pdf";
import { IssueList } from "@/registry/dahomey/ui/work/issue-list";
import { Kanban, type KanbanCardData } from "@/registry/dahomey/ui/work/kanban";
import { PaymentCardForm } from "@/registry/dahomey/ui/work/payment-card";
import { TransactionsTable } from "@/registry/dahomey/ui/work/transactions-table";
import { invoiceTotals, makeId, todayIso, type Invoice } from "@/registry/dahomey/ui/work/work-core";
import { GHOST, Icon, LABEL, SECONDARY } from "@/registry/dahomey/ui/work/work-ui";
import { CATEGORIES, COLUMNS, MENTIONS, PEOPLE, STATUSES, sampleCards, sampleInvoice, sampleIssues, sampleTransactions } from "./sample";

export type DemoSize = "full" | "card";

const noop = () => () => {};
/** False on the server and during hydration: the demos' dates are read in the visitor's zone. */
const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

/** Room the demo takes while it waits for the browser, so the page does not jump. */
const HEIGHT: Record<string, number> = { kanban: 560, "issue-list": 520, "invoice-editor": 1180, "invoice-pdf": 640, "transactions-table": 900, "payment-card": 340, "currency-input": 260, amount: 260 };

/** A live demo of one work item. */
export function WorkDemo({ slug, size = "full" }: { slug: string; size?: DemoSize }) {
  const mounted = useMounted();
  if (!mounted) return <div aria-hidden="true" className="rounded-xl bg-surface-1" style={{ height: HEIGHT[slug] ?? 320 }} />;
  return <Demo slug={slug} size={size} />;
}

function Demo({ slug, size }: { slug: string; size: DemoSize }) {
  switch (slug) {
    case "kanban":
      return <KanbanDemo />;
    case "issue-list":
      return <IssueDemo />;
    case "invoice-editor":
      return <InvoiceDemo />;
    case "invoice-pdf":
      return <PdfDemo />;
    case "transactions-table":
      return <TransactionsDemo />;
    case "payment-card":
      return <PaymentDemo />;
    case "currency-input":
      return <CurrencyDemo />;
    case "amount":
      return <AmountDemo compact={size === "card"} />;
    default:
      return null;
  }
}

function KanbanDemo() {
  const today = todayIso();
  const [cards, setCards] = React.useState<KanbanCardData[]>(() => sampleCards(today));
  const next = React.useRef(42);
  return (
    <Kanban<KanbanCardData>
      label="Lancement de la boutique"
      columns={COLUMNS}
      items={cards}
      onItemsChange={setCards}
      today={today}
      canMove={(card, to) => (to === "review" || to === "done") && !card.assignee ? "Assigne d'abord la carte" : true}
      onQuickAdd={(column, title) => ({ id: makeId("card"), column, title, ref: `ATG-${next.current++}`, priority: "none" })}
    />
  );
}

function IssueDemo() {
  const today = todayIso();
  const [issues, setIssues] = React.useState(() => sampleIssues(today));
  return <IssueList statuses={STATUSES} people={PEOPLE} issues={issues} onIssuesChange={setIssues} today={today} />;
}

function InvoiceDemo() {
  const [invoice, setInvoice] = React.useState<Invoice>(() => sampleInvoice(todayIso()));
  return <InvoiceEditor value={invoice} onValueChange={setInvoice} actions={<InvoicePdfButton invoice={invoice} mentions={MENTIONS} />} />;
}

function PdfDemo() {
  const invoice = React.useMemo(() => sampleInvoice(todayIso()), []);
  const [url, setUrl] = React.useState<string | null>(null);
  React.useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-1 p-3">
        <div className="mr-auto grid">
          <span className="text-[13px] font-medium">Facture {invoice.number}</span>
          <span className="text-[12px] text-muted-foreground">
            {invoice.lines.length} lignes · {invoice.to.name} · <Amount value={invoiceTotals(invoice).total} currency={invoice.currency} animate={false} />
          </span>
        </div>
        <InvoicePdfButton invoice={invoice} mentions={MENTIONS} download={false} label="Aperçu du PDF" onRendered={(blob) => setUrl(URL.createObjectURL(blob))} />
        <InvoicePdfButton invoice={invoice} mentions={MENTIONS} />
      </div>
      {url ? (
        <iframe title={`Aperçu de la facture ${invoice.number}`} src={`${url}#view=FitH&toolbar=0`} className="h-[640px] w-full rounded-xl bg-surface-1" />
      ) : (
        <div className="grid h-[200px] place-items-center rounded-xl bg-surface-1 text-center text-[13px] text-muted-foreground">
          <span className="grid justify-items-center gap-2">
            <Icon.file className="size-5" />
            Le PDF est créé dans ton navigateur au clic : rien ne part sur un serveur.
          </span>
        </div>
      )}
    </div>
  );
}

function TransactionsDemo() {
  const [rows, setRows] = React.useState(() => sampleTransactions(todayIso()));
  return <TransactionsTable currency="XOF" categories={CATEGORIES} transactions={rows} onTransactionsChange={setRows} />;
}

function PaymentDemo() {
  return (
    <div className="rounded-xl bg-surface-1 p-4 sm:p-6">
      <PaymentCardForm amount={4900} currency="EUR" onSubmit={() => new Promise((r) => setTimeout(r, 900))} />
      <p className="mt-4 text-[12px] text-muted-foreground">
        Essaie 4242 4242 4242 4242, une date future et n&apos;importe quel code : c&apos;est un numéro de test, rien n&apos;est envoyé.
      </p>
    </div>
  );
}

function CurrencyDemo() {
  const [price, setPrice] = React.useState<number | null>(150000);
  const [currency, setCurrency] = React.useState("EUR");
  const [deposit, setDeposit] = React.useState<number | null>(null);
  return (
    <div className="grid gap-4 rounded-xl bg-surface-1 p-4 sm:grid-cols-2 sm:p-5">
      <label className="grid content-start gap-1.5">
        <span className="text-[12.5px] font-medium">Prix du projet</span>
        <CurrencyInput value={price} onValueChange={setPrice} currency={currency} currencies={["EUR", "XOF", "USD"]} onCurrencyChange={setCurrency} min={0} />
        <span className="text-[12px] text-muted-foreground">Tape « 1 500,5 » ou « 1,500.50 », puis sors du champ.</span>
      </label>
      <label className="grid content-start gap-1.5">
        <span className="text-[12.5px] font-medium">Acompte (au plus le prix)</span>
        <CurrencyInput value={deposit} onValueChange={setDeposit} currency={currency} min={0} max={price ?? undefined} placeholder="0" />
        <span className="text-[12px] text-muted-foreground">Flèches pour ajouter une unité, Maj pour dix.</span>
      </label>
      <div className="flex items-baseline justify-between rounded-lg bg-surface-2 px-3.5 py-3 sm:col-span-2">
        <span className="text-[13px] text-muted-foreground">Reste à payer</span>
        <Amount value={Math.max(0, (price ?? 0) - (deposit ?? 0))} currency={currency} className="text-[18px] font-semibold" />
      </div>
    </div>
  );
}

function AmountDemo({ compact }: { compact: boolean }) {
  const [balance, setBalance] = React.useState(1_284_500);
  const [last, setLast] = React.useState(0);
  const move = (amount: number) => {
    setBalance((b) => b + amount);
    setLast(amount);
  };
  return (
    <div className={cn("grid gap-4 rounded-xl bg-surface-1 p-4 sm:p-5", !compact && "sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end")}>
      <div className="grid gap-1">
        <span className={LABEL}>Solde du compte</span>
        <Amount value={balance} currency="XOF" className="text-[34px] leading-tight font-semibold tracking-[-0.02em]" />
        <span className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
          <span>Dernière opération</span>
          {last === 0 ? "—" : <Amount value={last} currency="XOF" sign="always" tone="signed" />}
          <span aria-hidden="true">·</span>
          <Amount value={balance} currency="XOF" compact animate={false} />
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={SECONDARY} onClick={() => move(72_000)}>
          <Icon.arrowIn className="size-3.5" />
          Vente 72 000 F
        </button>
        <button type="button" className={SECONDARY} onClick={() => move(-186_000)}>
          <Icon.arrowOut className="size-3.5" />
          Achat 186 000 F
        </button>
        <button type="button" className={GHOST} onClick={() => (setBalance(1_284_500), setLast(0))}>
          Remettre
        </button>
      </div>
    </div>
  );
}
