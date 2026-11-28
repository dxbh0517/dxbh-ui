"use client";

import { DataBody, DataCell, DataHead, DataRow, DataTable, DataTh, useDataSort } from "@/registry/dxbh-ui/ui/data-table/data-table";
import { Delta } from "@/registry/dxbh-ui/ui/delta/delta";

type Row = { page: string; views: number; visitors: number; bounce: number; change: number };

const data: Row[] = [
  { page: "/", views: 48210, visitors: 31022, bounce: 38.2, change: 6.1 },
  { page: "/pricing", views: 12904, visitors: 9810, bounce: 41.7, change: 12.4 },
  { page: "/docs/getting-started", views: 10388, visitors: 7290, bounce: 22.9, change: -3.2 },
  { page: "/blog/launch", views: 8822, visitors: 8011, bounce: 64.0, change: 48.5 },
  { page: "/changelog", views: 4120, visitors: 2988, bounce: 30.1, change: -0.8 },
  { page: "/docs/api", views: 3995, visitors: 2104, bounce: 18.4, change: 4.0 },
  { page: "/careers", views: 1840, visitors: 1602, bounce: 55.3, change: -9.6 },
  { page: "/about", views: 1502, visitors: 1311, bounce: 49.9, change: 1.2 },
];

const n = new Intl.NumberFormat("en-US");

export default function DataTableDemo() {
  const { rows, sortProps } = useDataSort(data, { initial: { key: "views", direction: "descending" } });

  return (
    <div className="w-full max-w-2xl rounded-xl border bg-card pt-4">
      <DataTable caption="Top pages, last 30 days" showCaption inset maxHeight={260} minWidth={520} className="[&_caption]:px-5 sm:[&_caption]:px-6">
        <DataHead>
          <DataTh {...sortProps("page")}>Page</DataTh>
          <DataTh numeric {...sortProps("views", "descending")}>Views</DataTh>
          <DataTh numeric {...sortProps("visitors", "descending")}>Visitors</DataTh>
          <DataTh numeric {...sortProps("bounce", "descending")}>Bounce</DataTh>
          <DataTh numeric {...sortProps("change", "descending")}>Change</DataTh>
        </DataHead>
        <DataBody>
          {rows.map((r) => (
            <DataRow key={r.page}>
              <DataCell rowHeader emphasis className="font-mono text-[13px]">
                {r.page}
              </DataCell>
              <DataCell numeric emphasis>{n.format(r.views)}</DataCell>
              <DataCell numeric>{n.format(r.visitors)}</DataCell>
              <DataCell numeric>{r.bounce.toFixed(1)}%</DataCell>
              <DataCell numeric>
                <Delta dir={r.change > 0 ? "up" : r.change < 0 ? "down" : "flat"} value={`${Math.abs(r.change).toFixed(1)}%`} />
              </DataCell>
            </DataRow>
          ))}
        </DataBody>
      </DataTable>
    </div>
  );
}
