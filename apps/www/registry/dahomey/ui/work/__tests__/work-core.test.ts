import { describe, expect, it } from "vitest";
import {
  addDays,
  allocate,
  amountToInput,
  cashFlow,
  changeInvoiceCurrency,
  columnItems,
  currencyAffix,
  currencyExponent,
  detectIssuer,
  dueState,
  expiryState,
  filterTransactions,
  formatExpiryInput,
  formatMoney,
  formatRate,
  groupBy,
  groupCardNumber,
  hasRoom,
  invoiceTotals,
  isCardNumberValid,
  lineTotal,
  luhn,
  maskCardNumber,
  minorToDecimal,
  moveItem,
  mulDiv,
  nextInvoiceNumber,
  parseAmount,
  parseQuantity,
  pdfText,
  rescale,
  safeFileName,
  sortTransactions,
  toCsv,
  toScaled,
} from "../work-core";

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("integer money", () => {
  it("multiplies and divides exactly, rounding half away from zero", () => {
    expect(mulDiv(5, 1, 2)).toBe(3);
    expect(mulDiv(-5, 1, 2)).toBe(-3);
    expect(mulDiv(4, 1, 3)).toBe(1);
    expect(mulDiv(9_007_199_254_740, 1000, 1000)).toBe(9_007_199_254_740);
    expect(() => mulDiv(1, 1, 0)).toThrow();
  });

  it("reads decimals as written, not as floats", () => {
    expect(toScaled(1.005, 3)).toBe(1005);
    expect(toScaled(1.005, 2)).toBe(101);
    expect(toScaled(5.5, 2)).toBe(550);
    expect(toScaled(0.1 + 0.2, 2)).toBe(30);
    expect(toScaled(-2.5, 0)).toBe(-3);
  });

  it("knows each currency's minor unit and prints exact decimals", () => {
    expect(currencyExponent("EUR")).toBe(2);
    expect(currencyExponent("XOF")).toBe(0);
    expect(currencyExponent("KWD")).toBe(3);
    expect(minorToDecimal(12345, 2)).toBe("123.45");
    expect(minorToDecimal(-5, 2)).toBe("-0.05");
    expect(minorToDecimal(15000, 0)).toBe("15000");
    expect(rescale(1500, 2, 0)).toBe(15);
    expect(rescale(1550, 2, 0)).toBe(16);
    expect(rescale(15, 0, 2)).toBe(1500);
  });

  it("formats amounts per language, with a true minus sign", () => {
    expect(plain(formatMoney(123456, "EUR"))).toBe("1 234,56 €");
    expect(formatMoney(123456, "USD", { locale: "en" })).toBe("$1,234.56");
    expect(plain(formatMoney(-4200, "EUR"))).toBe("−42,00 €");
    expect(plain(formatMoney(4200, "EUR", { sign: "always" }))).toBe("+42,00 €");
    expect(plain(formatMoney(15000, "XOF"))).toMatch(/^15 000 F\s?CFA$/);
    expect(plain(formatMoney(123456, "EUR", { currencyDisplay: "none" }))).toBe("1 234,56");
    // 2^53 cents still print to the cent.
    expect(formatMoney(9_007_199_254_740_991, "USD", { locale: "en" })).toBe("$90,071,992,547,409.91");
  });

  it("knows where the symbol goes", () => {
    expect(currencyAffix("EUR", "fr")).toEqual({ symbol: "€", position: "suffix" });
    expect(currencyAffix("USD", "en")).toEqual({ symbol: "$", position: "prefix" });
  });

  it("parses what people type", () => {
    expect(parseAmount("1 234,56", 2)).toBe(123456);
    expect(parseAmount("1,234.56", 2)).toBe(123456);
    expect(parseAmount("1.234,56 €", 2)).toBe(123456);
    expect(parseAmount("12,3", 2)).toBe(1230);
    expect(parseAmount("12.345", 2)).toBe(1234500);
    expect(parseAmount("0,005", 2)).toBe(1);
    expect(parseAmount("-12", 2)).toBe(-1200);
    expect(parseAmount("−7,50", 2)).toBe(-750);
    expect(parseAmount("(7.50)", 2)).toBe(-750);
    expect(parseAmount("15 000", 0)).toBe(15000);
    expect(parseAmount("15.000", 0)).toBe(15000);
    expect(parseAmount("abc", 2)).toBeNull();
    expect(parseAmount("", 2)).toBeNull();
    expect(parseAmount("9".repeat(20), 2)).toBeNull();
    expect(amountToInput(123456, 2, "fr")).toBe("1234,56");
    expect(amountToInput(123456, 2, "en")).toBe("1234.56");
    expect(amountToInput(null, 2)).toBe("");
  });

  it("parses quantities and refuses negative ones", () => {
    expect(parseQuantity("1,5")).toBe(1.5);
    expect(parseQuantity("2.25")).toBe(2.25);
    expect(parseQuantity("-1")).toBeNull();
  });

  it("splits an amount without losing a cent", () => {
    expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(allocate(-100, [1, 1, 1])).toEqual([-34, -33, -33]);
    expect(allocate(1000, [0, 0])).toEqual([0, 0]);
    expect(allocate(999, [2, 1]).reduce((a, b) => a + b, 0)).toBe(999);
  });
});

describe("invoices", () => {
  const lines = [
    { id: "a", description: "Design", quantity: 3, unitPrice: 33333, vatRate: 20 },
    { id: "b", description: "Livres", quantity: 1.5, unitPrice: 1999, vatRate: 5.5 },
  ];

  it("computes a line once, from integers", () => {
    expect(lineTotal({ quantity: 3, unitPrice: 33333 })).toBe(99999);
    expect(lineTotal({ quantity: 1.5, unitPrice: 1999 })).toBe(2999);
    expect(lineTotal({ quantity: 0.1, unitPrice: 3 })).toBe(0);
    expect(lineTotal({ quantity: 0.333, unitPrice: 300 })).toBe(100);
  });

  it("taxes per rate on the sum of its lines", () => {
    const t = invoiceTotals({ lines, vatMode: "line" });
    expect(t.subtotal).toBe(102998);
    expect(t.vat).toEqual([
      { rate: 20, base: 99999, amount: 20000 },
      { rate: 5.5, base: 2999, amount: 165 },
    ]);
    expect(t.total).toBe(102998 + 20165);
  });

  it("takes a discount off before tax, shared between the rates", () => {
    const t = invoiceTotals({ lines, vatMode: "line", discount: { kind: "percent", value: 10 } });
    expect(t.discount).toBe(10300);
    expect(t.net).toBe(92698);
    expect(t.vat.map((v) => v.base).reduce((a, b) => a + b, 0)).toBe(92698);
    expect(t.total).toBe(t.net + t.vatTotal);
    const capped = invoiceTotals({ lines, vatMode: "line", discount: { kind: "amount", value: 10_000_000 } });
    expect(capped.net).toBe(0);
    expect(capped.total).toBe(0);
  });

  it("applies one rate in global mode and none in no-tax mode", () => {
    expect(invoiceTotals({ lines, vatMode: "global", globalVatRate: 18 }).vat).toEqual([{ rate: 18, base: 102998, amount: 18540 }]);
    const none = invoiceTotals({ lines, vatMode: "none" });
    expect(none.vat).toEqual([]);
    expect(none.total).toBe(102998);
  });

  it("moves prices to another currency's minor unit", () => {
    const moved = changeInvoiceCurrency({ currency: "EUR", lines, discount: { kind: "amount", value: 500 } }, "XOF");
    expect(moved.lines.map((l) => l.unitPrice)).toEqual([333, 20]);
    expect(moved.discount).toEqual({ kind: "amount", value: 5 });
  });

  it("numbers and dates", () => {
    expect(nextInvoiceNumber("F-2026-0007")).toBe("F-2026-0008");
    expect(nextInvoiceNumber("F-2026-0999")).toBe("F-2026-1000");
    expect(nextInvoiceNumber("99")).toBe("100");
    expect(nextInvoiceNumber("DRAFT")).toBe("DRAFT-1");
    expect(addDays("2026-12-14", 30)).toBe("2027-01-13");
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(plain(formatRate(5.5))).toBe("5,5 %");
    expect(formatRate(20, "en")).toBe("20%");
  });
});

describe("safe text", () => {
  it("strips control and direction characters from PDF text", () => {
    expect(pdfText("Fac\u0000ture\u202e\u0007 1\u202f234 €\nligne 2")).toBe("Facture 1\u00a0234 €\nligne 2");
    expect(pdfText(null)).toBe("");
    expect(pdfText("x".repeat(50), 10)).toHaveLength(10);
  });

  it("makes file names safe", () => {
    expect(safeFileName("Facture F-2026/0007 — Atelier Ganvié", "pdf")).toBe("Facture-F-2026-0007-Atelier-Ganvie.pdf");
    expect(safeFileName("../../etc/passwd", "pdf")).toBe("etc-passwd.pdf");
    expect(safeFileName("", "csv")).toBe("document.csv");
  });

  it("neutralises formulas in CSV text cells, keeps numbers as numbers", () => {
    const csv = toCsv(["a", "b"], [["=HYPERLINK(\"x\")", -1250], ["+1", "@SUM(A1)"], ["-2", "\tx"], ["ok; fine", null]]);
    const lines = csv.slice(1).split("\r\n");
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(lines[1]).toBe(`"'=HYPERLINK(""x"")",-1250`);
    expect(lines[2]).toBe("'+1,'@SUM(A1)");
    expect(lines[3]).toBe("'-2,'\tx");
    expect(lines[4]).toBe('"ok; fine",');
  });
});

describe("kanban", () => {
  const items = [
    { id: "1", column: "todo" },
    { id: "2", column: "todo" },
    { id: "3", column: "doing" },
    { id: "4", column: "todo" },
  ];

  it("moves an item within and across columns, keeping the rest in order", () => {
    expect(columnItems(moveItem(items, "4", "todo", 0), "todo").map((i) => i.id)).toEqual(["4", "1", "2"]);
    expect(columnItems(moveItem(items, "1", "todo", 5), "todo").map((i) => i.id)).toEqual(["2", "4", "1"]);
    const across = moveItem(items, "2", "doing", 0);
    expect(columnItems(across, "doing").map((i) => i.id)).toEqual(["2", "3"]);
    expect(columnItems(across, "todo").map((i) => i.id)).toEqual(["1", "4"]);
    expect(columnItems(moveItem(items, "3", "done", 0), "done").map((i) => i.id)).toEqual(["3"]);
    expect(moveItem(items, "nope", "todo", 0)).toEqual(items);
  });

  it("respects a column limit", () => {
    expect(hasRoom(items, { id: "doing", limit: 1 })).toBe(false);
    expect(hasRoom(items, { id: "doing", limit: 1 }, "3")).toBe(true);
    expect(hasRoom(items, { id: "doing" })).toBe(true);
  });
});

describe("issues", () => {
  it("groups in order and keeps empty groups", () => {
    const g = groupBy([{ s: "b" }, { s: "a" }, { s: "x" }], (i) => i.s, ["a", "b", "c"]);
    expect(g.map((x) => [x.id, x.items.length])).toEqual([
      ["a", 1],
      ["b", 1],
      ["c", 0],
      ["x", 1],
    ]);
  });

  it("reads a due date against today", () => {
    expect(dueState("2026-12-13", "2026-12-14")).toBe("overdue");
    expect(dueState("2026-12-14", "2026-12-14")).toBe("today");
    expect(dueState("2026-12-16", "2026-12-14")).toBe("soon");
    expect(dueState("2027-01-16", "2026-12-14")).toBe("later");
    expect(dueState(undefined, "2026-12-14")).toBeNull();
  });
});

describe("transactions", () => {
  const list = [
    { id: "1", date: "2026-12-01", description: "Loyer atelier", amount: -85000, category: "rent" },
    { id: "2", date: "2026-12-03", description: "Virement Société Générale", counterparty: "Kpètè SARL", amount: 240000, category: null },
    { id: "3", date: "2026-12-02", description: "Électricité", amount: -12000, category: "utilities" },
  ];

  it("filters by search (accents folded), direction and category", () => {
    expect(filterTransactions(list, { query: "electricite" }).map((t) => t.id)).toEqual(["3"]);
    expect(filterTransactions(list, { query: "kpete" }).map((t) => t.id)).toEqual(["2"]);
    expect(filterTransactions(list, { direction: "out" }).map((t) => t.id)).toEqual(["1", "3"]);
    expect(filterTransactions(list, { category: "" }).map((t) => t.id)).toEqual(["2"]);
  });

  it("sorts and sums", () => {
    expect(sortTransactions(list, { by: "date", dir: "desc" }).map((t) => t.id)).toEqual(["2", "3", "1"]);
    expect(sortTransactions(list, { by: "amount", dir: "asc" }).map((t) => t.id)).toEqual(["1", "3", "2"]);
    expect(cashFlow(list)).toEqual({ in: 240000, out: -97000, net: 143000 });
  });
});

describe("payment cards", () => {
  it("detects the network", () => {
    expect(detectIssuer("4242")).toBe("visa");
    expect(detectIssuer("5555")).toBe("mastercard");
    expect(detectIssuer("2223")).toBe("mastercard");
    expect(detectIssuer("3782")).toBe("amex");
    expect(detectIssuer("6011")).toBe("discover");
    expect(detectIssuer("9999")).toBe("unknown");
  });

  it("groups and masks as printed", () => {
    expect(groupCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(groupCardNumber("378282246310005")).toBe("3782 822463 10005");
    expect(groupCardNumber("42424242424242429999")).toBe("4242 4242 4242 4242 999");
    expect(maskCardNumber("4242")).toBe("4242 •••• •••• ••••");
    expect(maskCardNumber("3782")).toBe("3782 •••••• •••••");
  });

  it("checks Luhn and lengths", () => {
    expect(luhn("4242424242424242")).toBe(true);
    expect(luhn("4242424242424241")).toBe(false);
    expect(isCardNumberValid("4242 4242 4242 4242")).toBe(true);
    expect(isCardNumberValid("378282246310005")).toBe(true);
    expect(isCardNumberValid("4242424242")).toBe(false);
  });

  it("formats and checks the expiry", () => {
    expect(formatExpiryInput("4")).toBe("04 / ");
    expect(formatExpiryInput("1")).toBe("1");
    expect(formatExpiryInput("12")).toBe("12 / ");
    expect(formatExpiryInput("12", true)).toBe("12");
    expect(formatExpiryInput("1228")).toBe("12 / 28");
    const now = new Date(2026, 11, 14);
    expect(expiryState("12 / 26", now)).toBe("valid");
    expect(expiryState("11 / 26", now)).toBe("expired");
    expect(expiryState("13 / 27", now)).toBe("invalid");
    expect(expiryState("12 / 2", now)).toBe("incomplete");
    expect(expiryState("", now)).toBe("empty");
  });
});
