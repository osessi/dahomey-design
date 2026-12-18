"use client";

import { type ReactNode, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Odometer } from "@/components/dahomey/motion/odometer";
import { RangeSlider } from "@/components/dahomey/sections/range-slider";
import { type Channel, type Lever, project, type RevenueInput } from "@/components/dahomey/sections/revenue-model";
import { Eyebrow } from "@/components/dahomey/sections/section-ui";

export type { Channel, Lever, RevenueInput } from "@/components/dahomey/sections/revenue-model";

/**
 * A revenue calculator that compares two engines over a year: the visitor's own network, finite
 * and free, and paid acquisition, costly but unending. They stack the channels they want, switch
 * levers on, and see what each decision adds: the revenue of month 12, the subscribers, the
 * cumulated profit and the month it turns positive, month by month in a chart and channel by
 * channel in a table. Every rate is visible and adjustable; churn is always counted.
 */

export type RevenueCalculatorProps = {
  channels: Channel[];
  levers?: Lever[];
  initial: RevenueInput;
  currency?: string;
  locale?: string;
  /** What a subscriber buys, under the network settings. */
  offer?: ReactNode;
  className?: string;
};

function Setting({ label, hint, value, children }: { label: string; hint: string; value: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[14px] font-medium">{label}</span>
        <span className="font-mono text-[13px] tabular-nums">{value}</span>
      </div>
      {children}
      <span className="text-[12.5px] leading-snug text-muted-foreground">{hint}</span>
    </div>
  );
}

function Chart({ months, money }: { months: ReturnType<typeof project>["months"]; money: (n: number) => string }) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(1, ...months.map((m) => Math.max(m.revenue, m.cost))) * 1.08;
  const shown = at === null ? months[months.length - 1] : months[at];
  const cost = months[0]?.cost ?? 0;
  return (
    <figure className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-[2px] bg-primary" />
            Réseau
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-[2px] bg-[var(--brand-2,#6f60e6)]" />
            Acquisition
          </span>
          {cost > 0 ? (
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-0 w-3 border-t border-dashed border-foreground/60" />
              Budget
            </span>
          ) : null}
        </span>
        <span className="font-mono text-foreground tabular-nums" aria-live="polite">
          Mois {shown.month} · {money(shown.revenue)}
        </span>
      </div>
      <div className="relative h-[180px]" onPointerLeave={() => setAt(null)}>
        <div className="absolute inset-0 flex items-end gap-[6px]">
          {months.map((m, i) => {
            const net = (m.networkRevenue / top) * 100;
            const acq = (Math.max(0, m.revenue - m.networkRevenue) / top) * 100;
            return (
              <button
                key={m.month}
                type="button"
                onPointerEnter={() => setAt(i)}
                onFocus={() => setAt(i)}
                onBlur={() => setAt(null)}
                aria-label={`Mois ${m.month} : ${money(m.revenue)} de revenus, ${m.subscribers} abonnés`}
                className={cn("flex h-full min-w-0 flex-1 cursor-default flex-col justify-end rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ring", at !== null && at !== i && "opacity-55")}
              >
                <span className="dh-rc-grow block w-full rounded-t-[3px] bg-[var(--brand-2,#6f60e6)] transition-[height] duration-500 motion-reduce:transition-none" style={{ height: `${acq}%`, animationDelay: `${i * 30}ms` }} />
                <span className={cn("dh-rc-grow block w-full bg-primary transition-[height] duration-500 motion-reduce:transition-none", acq === 0 && "rounded-t-[3px]")} style={{ height: `${net}%`, animationDelay: `${i * 30}ms` }} />
              </button>
            );
          })}
        </div>
        {cost > 0 ? <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground/60" style={{ bottom: `${(cost / top) * 100}%` }} /> : null}
      </div>
      <div aria-hidden="true" className="flex gap-[6px] font-mono text-[10.5px] text-muted-foreground">
        {months.map((m) => (
          <span key={m.month} className="flex-1 text-center tabular-nums">
            {m.month}
          </span>
        ))}
      </div>
      <style>{`.dh-rc-grow{animation:dh-rc-grow .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:bottom}@keyframes dh-rc-grow{from{transform:scaleY(0)}}@media (prefers-reduced-motion:reduce){.dh-rc-grow{animation:none}}`}</style>
    </figure>
  );
}

export function RevenueCalculator({ channels, levers = [], initial, currency = "EUR", locale = "fr-FR", offer, className }: RevenueCalculatorProps) {
  const [input, setInput] = useState<RevenueInput>(initial);
  const set = <K extends keyof RevenueInput>(k: K, v: RevenueInput[K]) => setInput((p) => ({ ...p, [k]: v }));
  const r = useMemo(() => project(input, channels, levers), [input, channels, levers]);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(Math.round(n));
  const num = (n: number) => Math.round(n).toLocaleString(locale);
  const pct = (n: number) => `${n.toLocaleString(locale, { maximumFractionDigits: 1 })} %`;
  const symbol = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? "";
  const card = "grid gap-5 rounded-xl bg-[var(--surface-1,var(--card))] p-5 @3xl:p-6";
  const toggle = (id: string) =>
    setInput((p) => ({ ...p, channels: p.channels.some((c) => c.id === id) ? p.channels.filter((c) => c.id !== id) : [...p.channels, { id, budget: 300 }] }));

  return (
    <div className={cn("@container w-full", className)} data-testid="revenue-calculator">
      <div className="grid gap-3 @4xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)] @4xl:items-start">
        <div className="grid gap-3">
          <section className={card} aria-labelledby="rc-network">
            <h3 id="rc-network" className="flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.01em]">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-primary" />
              Votre réseau
            </h3>
            {offer ? <p className="-mt-2 text-[13px] text-muted-foreground">{offer}</p> : null}
            <Setting label="Taille du réseau" hint="Pairs ou clients réellement joignables." value={`${num(input.network)} pers.`}>
              <RangeSlider min={10} max={2000} step={10} value={input.network} onChange={(v) => set("network", v)} valueText={`${num(input.network)} personnes`} label="Taille du réseau" />
            </Setting>
            <Setting label="Prix mensuel" hint="Ce que chaque abonné paie par mois." value={money(input.price)}>
              <RangeSlider min={5} max={500} step={5} value={input.price} onChange={(v) => set("price", v)} valueText={money(input.price)} label="Prix mensuel" />
            </Setting>
            <Setting label="Taux d'adoption" hint="Part du réseau qui s'abonne. Restez prudent." value={pct(input.adoption)}>
              <RangeSlider min={1} max={80} value={input.adoption} onChange={(v) => set("adoption", v)} valueText={pct(input.adoption)} label="Taux d'adoption" />
            </Setting>
            <Setting label="Résiliations par mois" hint="Entre 2 et 5 % est courant." value={pct(input.churn)}>
              <RangeSlider min={0} max={15} step={0.5} value={input.churn} onChange={(v) => set("churn", v)} valueText={pct(input.churn)} label="Résiliations par mois" />
            </Setting>
          </section>

          <section className={card} aria-labelledby="rc-acq">
            <div className="flex items-center justify-between gap-3">
              <h3 id="rc-acq" className="flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.01em]">
                <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-[var(--brand-2,#6f60e6)]" />
                Acquisition payante
              </h3>
              <button
                type="button"
                role="switch"
                aria-checked={input.acquisition}
                aria-labelledby="rc-acq"
                onClick={() => set("acquisition", !input.acquisition)}
                className={cn("relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", input.acquisition ? "bg-[var(--brand-2,#6f60e6)]" : "bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)]")}
              >
                <span aria-hidden="true" className={cn("absolute top-[3px] left-[3px] size-4 rounded-full bg-background transition-transform motion-reduce:transition-none", input.acquisition && "translate-x-[18px]")} />
              </button>
            </div>
            {input.acquisition ? (
              <>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Canaux">
                  {channels.map((c) => {
                    const on = input.channels.some((x) => x.id === c.id);
                    return (
                      <button key={c.id} type="button" aria-pressed={on} onClick={() => toggle(c.id)} title={c.note} className={cn("h-8 rounded-md px-2.5 text-[12.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", on ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground")}>
                        {c.label}
                      </button>
                    );
                  })}
                </div>
                {input.channels.map((sel) => {
                  const c = channels.find((x) => x.id === sel.id);
                  if (!c) return null;
                  return (
                    <Setting key={c.id} label={`Budget ${c.label}`} hint={c.note ?? `${money(c.costPerVisitor)} le visiteur, ${pct(c.visitorToLead)} laissent leurs coordonnées.`} value={`${money(sel.budget)} / mois`}>
                      <RangeSlider min={50} max={5000} step={50} value={sel.budget} onChange={(v) => setInput((p) => ({ ...p, channels: p.channels.map((x) => (x.id === c.id ? { ...x, budget: v } : x)) }))} valueText={`${money(sel.budget)} par mois`} label={`Budget ${c.label}`} />
                    </Setting>
                  );
                })}
                <Setting label="Prospects qui signent" hint="Part des prospects qui deviennent abonnés." value={pct(input.leadToClient)}>
                  <RangeSlider min={1} max={50} value={input.leadToClient} onChange={(v) => set("leadToClient", v)} valueText={pct(input.leadToClient)} label="Prospects qui signent" />
                </Setting>
              </>
            ) : (
              <p className="-mt-2 text-[13px] text-muted-foreground">Activez-la pour comparer : le réseau est gratuit mais fini, l&apos;acquisition coûte mais ne s&apos;épuise pas.</p>
            )}
          </section>

          {levers.length ? (
            <section className={card} aria-labelledby="rc-levers">
              <h3 id="rc-levers" className="text-[16px] font-semibold tracking-[-0.01em]">
                Leviers
              </h3>
              <ul className="grid gap-1.5">
                {levers.map((l) => {
                  const on = input.levers.includes(l.id);
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("levers", on ? input.levers.filter((x) => x !== l.id) : [...input.levers, l.id])}
                        className={cn("grid w-full gap-0.5 rounded-lg px-3.5 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", on ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] hover:bg-[var(--surface-3,var(--muted))]")}
                      >
                        <span className="text-[13.5px] font-medium">{l.label}</span>
                        <span className={cn("text-[12px]", on ? "opacity-75" : "text-muted-foreground")}>{l.detail}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>

        <div className="grid gap-3 @4xl:sticky @4xl:top-4">
          <section className={cn(card, "gap-6")} aria-label="Projection sur douze mois">
            <div className="grid gap-2">
              <Eyebrow>Revenu mensuel au mois 12</Eyebrow>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <Odometer value={r.finalRevenue} suffix={` ${symbol}`} decimals={0} locale={locale} className="text-[52px] leading-none font-light tracking-[-0.045em] @3xl:text-[64px]" />
                <span className="text-[15px] text-muted-foreground">par mois</span>
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3">
              {[
                ["Abonnés", num(r.finalSubscribers)],
                ["Bénéfice sur 12 mois", money(r.totalProfit)],
                ["Rentable dès", r.breakEven === null ? "après 12 mois" : `le mois ${r.breakEven}`],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 rounded-lg bg-[var(--surface-2,var(--muted))] px-3.5 py-3">
                  <dt className="text-[12px] text-muted-foreground">{k}</dt>
                  <dd className={cn("text-[17px] font-medium tracking-[-0.01em] tabular-nums", k === "Bénéfice sur 12 mois" && r.totalProfit < 0 && "text-destructive")}>{v}</dd>
                </div>
              ))}
            </dl>
            <Chart months={r.months} money={money} />
          </section>

          {r.perChannel.length ? (
            <section className={card} aria-labelledby="rc-funnel">
              <h3 id="rc-funnel" className="text-[16px] font-semibold tracking-[-0.01em]">
                Par canal, chaque mois
              </h3>
              <div tabIndex={0} role="region" aria-label="Détail par canal" className="-mx-1 overflow-x-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <table className="w-full min-w-[460px] text-[13px]">
                  <thead>
                    <tr className="text-left font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
                      <th className="px-1 pb-2 font-normal">Canal</th>
                      <th className="px-1 pb-2 text-right font-normal">Budget</th>
                      <th className="px-1 pb-2 text-right font-normal">Visiteurs</th>
                      <th className="px-1 pb-2 text-right font-normal">Prospects</th>
                      <th className="px-1 pb-2 text-right font-normal">Abonnés</th>
                      <th className="px-1 pb-2 text-right font-normal">Coût / abonné</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {r.perChannel.map((c) => (
                      <tr key={c.id} className="border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
                        <td className="px-1 py-2 font-medium">{c.label}</td>
                        <td className="px-1 py-2 text-right font-mono">{money(c.budget)}</td>
                        <td className="px-1 py-2 text-right font-mono">{num(c.visitors)}</td>
                        <td className="px-1 py-2 text-right font-mono">{num(c.leads)}</td>
                        <td className="px-1 py-2 text-right font-mono">{num(c.clients)}</td>
                        <td className="px-1 py-2 text-right font-mono">{c.costPerClient ? money(c.costPerClient) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[12.5px] text-muted-foreground">
                Un abonné rapporte {money(r.clientValue)} sur sa durée de vie ({pct(r.effective.churn)} de résiliations par mois). Les canaux montent en régime à leur rythme.
              </p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
