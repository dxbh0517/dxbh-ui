import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  compareValues,
  DataBody,
  DataCell,
  DataHead,
  DataRow,
  DataTable,
  DataTh,
  sortRows,
  useDataSort,
} from "@/registry/dxbh-ui/ui/data-table/data-table";

type Row = { name: string; views: number | null };
const data: Row[] = [
  { name: "beta", views: 20 },
  { name: "Alpha 10", views: null },
  { name: "alpha 9", views: 50 },
];

function Demo() {
  const { rows, sortProps } = useDataSort(data);
  return (
    <DataTable caption="Pages">
      <DataHead>
        <DataTh {...sortProps("name")}>Name</DataTh>
        <DataTh numeric {...sortProps("views", "descending")}>Views</DataTh>
        <DataTh>Plain</DataTh>
      </DataHead>
      <DataBody>
        {rows.map((r) => (
          <DataRow key={r.name}>
            <DataCell rowHeader>{r.name}</DataCell>
            <DataCell numeric>{r.views ?? "—"}</DataCell>
            <DataCell>x</DataCell>
          </DataRow>
        ))}
      </DataBody>
    </DataTable>
  );
}

const firstColumn = () => screen.getAllByRole("rowheader").map((c) => c.textContent);

describe("DataTable", () => {
  it("is a captioned table with sticky headers and tabular numeric cells", () => {
    render(<Demo />);
    expect(screen.getByRole("table", { name: "Pages" })).toBeInTheDocument();
    const headers = screen.getAllByRole("columnheader");
    for (const th of headers) expect(th).toHaveClass("sticky", "top-0");
    expect(headers[1]).toHaveClass("text-right", "tabular-nums");
    const numeric = document.querySelectorAll('[data-numeric="true"]');
    expect(numeric).toHaveLength(3);
    numeric.forEach((c) => expect(c).toHaveClass("tabular-nums", "text-right"));
  });

  it("sorts with aria-sort only on the sorted column", () => {
    render(<Demo />);
    const [name, views, plain] = screen.getAllByRole("columnheader");
    expect(name).not.toHaveAttribute("aria-sort");
    expect(within(plain).queryByRole("button")).toBeNull();

    fireEvent.click(within(name).getByRole("button", { name: "Name" }));
    expect(name).toHaveAttribute("aria-sort", "ascending");
    expect(firstColumn()).toEqual(["alpha 9", "Alpha 10", "beta"]);

    fireEvent.click(within(name).getByRole("button"));
    expect(name).toHaveAttribute("aria-sort", "descending");
    expect(firstColumn()).toEqual(["beta", "Alpha 10", "alpha 9"]);

    // A new column starts at its own first direction; empties stay last.
    fireEvent.click(within(views).getByRole("button"));
    expect(views).toHaveAttribute("aria-sort", "descending");
    expect(name).not.toHaveAttribute("aria-sort");
    expect(firstColumn()).toEqual(["alpha 9", "beta", "Alpha 10"]);
    fireEvent.click(within(views).getByRole("button"));
    expect(firstColumn()).toEqual(["beta", "alpha 9", "Alpha 10"]);
  });

  it("writes scroll-edge state straight onto the scroller", () => {
    const { container } = render(<Demo />);
    const scroller = container.querySelector('[data-slot="data-table"]') as HTMLElement;
    Object.defineProperty(scroller, "scrollWidth", { value: 800, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 400, configurable: true });
    scroller.scrollLeft = 100;
    scroller.scrollTop = 20;
    fireEvent.scroll(scroller);
    expect(scroller.style.getPropertyValue("--data-table-fade-l")).toBe("24px");
    expect(scroller.style.getPropertyValue("--data-table-fade-r")).toBe("24px");
    expect(scroller).toHaveAttribute("data-scrolled-y");

    scroller.scrollLeft = 400;
    scroller.scrollTop = 0;
    fireEvent.scroll(scroller);
    expect(scroller.style.getPropertyValue("--data-table-fade-r")).toBe("0px");
    expect(scroller).not.toHaveAttribute("data-scrolled-y");
  });
});

describe("sorting helpers", () => {
  it("compares numbers, natural text and dates, with empties last", () => {
    expect(compareValues(2, 10)).toBeLessThan(0);
    expect(compareValues("item 2", "item 10")).toBeLessThan(0);
    expect(compareValues(new Date(1), new Date(2))).toBeLessThan(0);
    expect(compareValues(null, 1)).toBeGreaterThan(0);
    expect(compareValues(undefined, "")).toBe(0);
  });
  it("is stable and returns a copy when unsorted", () => {
    const rows = [{ k: 1, id: "a" }, { k: 1, id: "b" }, { k: 0, id: "c" }];
    const get = (r: (typeof rows)[number], key: string) => r[key as "k"];
    expect(sortRows(rows, { key: "k", direction: "descending" }, get).map((r) => r.id)).toEqual(["a", "b", "c"]);
    const copy = sortRows(rows, null, get);
    expect(copy).toEqual(rows);
    expect(copy).not.toBe(rows);
  });
});
