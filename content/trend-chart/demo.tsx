"use client";

import { TrendChart } from "@/registry/dxbh-ui/ui/trend-chart/trend-chart";

const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = [42, 45, 44, 51, 49, 56, 61, 59, 66, 71, 69, 78].map((v) => v * 1000);
const lastYear = [38, 40, 41, 43, 44, 47, 49, 50, 52, 55, 57, 60].map((v) => v * 1000);

export default function TrendChartDemo() {
  return (
    <div className="grid w-full max-w-xl gap-10">
      <TrendChart
        title="Revenue"
        meta="2026"
        values={revenue}
        label="Revenue"
        labels={labels}
        format="currency"
        benchmark={{ value: 60000, label: "Target" }}
        ariaLabel="Monthly revenue in 2026, rising from $42,000 in January to $78,000 in December"
      />
      <TrendChart
        title="This year vs last year"
        series={[
          { key: "this", label: "2026", values: revenue },
          { key: "last", label: "2025", values: lastYear },
        ]}
        labels={labels}
        format="compact"
        height="sm"
        ariaLabel="Monthly revenue, 2026 compared with 2025; 2026 is ahead every month"
      />
    </div>
  );
}
