// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../table";

afterEach(cleanup);

function Example() {
  return (
    <Table>
      <TableCaption>Recent invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-001</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell className="text-right">250 €</TableCell>
        </TableRow>
        <TableRow data-state="selected">
          <TableCell>INV-002</TableCell>
          <TableCell>Pending</TableCell>
          <TableCell className="text-right">150 €</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-right">400 €</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe("Table", () => {
  it("keeps native table semantics", () => {
    render(<Example />);
    const table = screen.getByRole("table", { name: "Recent invoices" });
    const groups = within(table).getAllByRole("rowgroup");
    expect(groups.map((g) => g.tagName)).toEqual(["THEAD", "TBODY", "TFOOT"]);
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual(["Invoice", "Status", "Amount"]);
    expect(headers.every((h) => h.tagName === "TH" && h.getAttribute("scope") === "col")).toBe(true);
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(within(table).getAllByRole("cell")).toHaveLength(8);
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("scrolls horizontally inside its own container", () => {
    const { container } = render(<Example />);
    const wrap = container.querySelector('[data-slot="table-container"]')!;
    expect(wrap.className).toContain("overflow-x-auto");
    expect(wrap.querySelector("table")).toBeTruthy();
  });
});
