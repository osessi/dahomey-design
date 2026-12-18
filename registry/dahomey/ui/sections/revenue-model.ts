/*
 * The revenue calculator's model, apart from the screen. Two engines compared over twelve months:
 * the owner's network, finite and free, converted progressively; and paid acquisition, costly but
 * unending, each channel with its own yield and its own ramp-up. Churn applies to both. Levers
 * multiply rates. Every rate is an input: nothing is hidden.
 */

export type Channel = {
  id: string;
  label: string;
  /** Cost of one visitor, in currency units. */
  costPerVisitor: number;
  /** Visitors who leave their details, in percent. */
  visitorToLead: number;
  /** Months before the channel runs at full yield. */
  rampMonths: number;
  note?: string;
};

export type Lever = {
  id: string;
  label: string;
  detail: string;
  /** Multipliers on the rates (1 = no change). */
  effects: Partial<Record<"price" | "adoption" | "visitorToLead" | "leadToClient" | "churn", number>>;
};

export type RevenueInput = {
  /** People in the network who could subscribe. */
  network: number;
  /** Monthly price per subscriber. */
  price: number;
  /** Share of the network that subscribes, in percent. */
  adoption: number;
  /** Subscribers lost each month, in percent. */
  churn: number;
  /** Paid acquisition on or off. */
  acquisition: boolean;
  /** Chosen channels and their monthly budget. */
  channels: { id: string; budget: number }[];
  /** Leads who become subscribers, in percent. */
  leadToClient: number;
  /** Active levers, by id. */
  levers: string[];
};

export type Month = { month: number; fromNetwork: number; fromAcquisition: number; subscribers: number; revenue: number; networkRevenue: number; cost: number; profit: number };

export type Projection = {
  months: Month[];
  /** Revenue of month 12. */
  finalRevenue: number;
  finalSubscribers: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  /** First month the cumulated profit is positive; null when it never is within the year. */
  breakEven: number | null;
  budget: number;
  costPerClient: number;
  /** Price × average lifetime (1 / churn). */
  clientValue: number;
  funnel: { visitors: number; leads: number; clients: number };
  perChannel: { id: string; label: string; budget: number; visitors: number; leads: number; clients: number; costPerClient: number }[];
  /** The rates after levers. */
  effective: { price: number; adoption: number; leadToClient: number; churn: number; visitorToLead: number };
};

/** 0 → 1 over `months`, eased (smoothstep): how far a ramp-up has come by `month`. */
export function ramp(month: number, months: number): number {
  const t = Math.min(1, Math.max(0, month / Math.max(months, 1)));
  return t * t * (3 - 2 * t);
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function project(input: RevenueInput, catalogue: Channel[], levers: Lever[] = []): Projection {
  const active = levers.filter((l) => input.levers.includes(l.id));
  const mult = (k: keyof Lever["effects"]) => active.reduce((acc, l) => acc * (l.effects[k] ?? 1), 1);
  const price = Math.max(0, input.price * mult("price"));
  const adoption = clamp(input.adoption * mult("adoption"), 0, 100);
  const leadToClient = clamp(input.leadToClient * mult("leadToClient"), 0, 100);
  const churn = clamp(input.churn * mult("churn"), 0, 100);
  const vtl = mult("visitorToLead");
  const target = Math.round((Math.max(0, Math.round(input.network)) * adoption) / 100);

  const chosen = (input.acquisition ? input.channels : []).flatMap((c) => {
    const channel = catalogue.find((x) => x.id === c.id);
    return channel ? [{ channel, budget: Math.max(0, c.budget) }] : [];
  });
  const yieldOf = ({ channel, budget }: (typeof chosen)[number]) => {
    const visitors = channel.costPerVisitor > 0 ? budget / channel.costPerVisitor : 0;
    const leads = (visitors * clamp(channel.visitorToLead * vtl, 0, 100)) / 100;
    return { visitors, leads, clients: (leads * leadToClient) / 100 };
  };
  const budget = chosen.reduce((a, c) => a + c.budget, 0);

  const months: Month[] = [];
  let acquired = 0;
  let revenueSum = 0;
  let costSum = 0;
  let profitSum = 0;
  let breakEven: number | null = null;
  for (let month = 1; month <= 12; month++) {
    const fromNetwork = Math.round(target * ramp(month, 12) * (1 - churn / 100));
    const fresh = chosen.reduce((a, c) => a + yieldOf(c).clients * ramp(month, c.channel.rampMonths + 1), 0);
    acquired = acquired * (1 - churn / 100) + fresh;
    const subscribers = Math.round(fromNetwork + acquired);
    const revenue = Math.round(subscribers * price);
    const cost = Math.round(budget);
    const profit = revenue - cost;
    revenueSum += revenue;
    costSum += cost;
    profitSum += profit;
    if (breakEven === null && profitSum > 0) breakEven = month;
    months.push({ month, fromNetwork, fromAcquisition: Math.round(acquired), subscribers, revenue, networkRevenue: Math.round(fromNetwork * price), cost, profit });
  }

  const perChannel = chosen
    .map((c) => {
      const y = yieldOf(c);
      return { id: c.channel.id, label: c.channel.label, budget: c.budget, visitors: Math.round(y.visitors), leads: Math.round(y.leads), clients: Math.round(y.clients), costPerClient: y.clients > 0 ? Math.round(c.budget / y.clients) : 0 };
    })
    .sort((a, b) => b.clients - a.clients);
  const clients = perChannel.reduce((a, c) => a + c.clients, 0);
  const last = months[months.length - 1];
  return {
    months,
    finalRevenue: last.revenue,
    finalSubscribers: last.subscribers,
    totalRevenue: revenueSum,
    totalCost: costSum,
    totalProfit: profitSum,
    breakEven,
    budget,
    costPerClient: clients > 0 ? Math.round(budget / clients) : 0,
    clientValue: Math.round(price * (churn > 0 ? 100 / churn : 36)),
    funnel: { visitors: perChannel.reduce((a, c) => a + c.visitors, 0), leads: perChannel.reduce((a, c) => a + c.leads, 0), clients },
    perChannel,
    effective: { price, adoption, leadToClient, churn, visitorToLead: clamp(100 * vtl, 0, 1000) },
  };
}
