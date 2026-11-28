import { describe, expect, it } from "vitest";
import {
  areaPath,
  axisIndices,
  chartDomain,
  clampPercent,
  indexToX,
  nearestIndex,
  seriesToPoints,
  smoothPath,
  valueToY,
} from "@/registry/dxbh-ui/lib/chart-geometry";

describe("chartDomain", () => {
  it("adds more headroom below than above", () => {
    expect(chartDomain([[10, 20]])).toEqual({ min: 8, max: 21.5 });
  });
  it("never drops below zero for non-negative data", () => {
    expect(chartDomain([[0, 5, 10]]).min).toBe(0);
  });
  it("keeps negative data negative", () => {
    expect(chartDomain([[-10, 10]]).min).toBeLessThan(-10);
  });
  it("centres a flat series instead of collapsing it", () => {
    expect(valueToY(4, chartDomain([[4, 4, 4]]))).toBe(0.5);
    expect(valueToY(0, chartDomain([[0, 0]]))).toBe(0.5);
  });
  it("folds extra values such as a benchmark into the range", () => {
    expect(chartDomain([[10, 12]], [40]).max).toBeGreaterThan(40);
  });
  it("ignores non-finite values and survives empty input", () => {
    expect(chartDomain([])).toEqual({ min: 0, max: 1 });
    expect(chartDomain([[NaN, Infinity]])).toEqual({ min: 0, max: 1 });
    expect(chartDomain([[10, NaN, 20]])).toEqual({ min: 8, max: 21.5 });
  });
});

describe("points", () => {
  it("spreads points evenly from 0 to 1 with y = 0 at the top", () => {
    const pts = seriesToPoints([1, 2, 3], { min: 0, max: 4 });
    expect(pts.map((p) => p.x)).toEqual([0, 0.5, 1]);
    expect(pts[0].y).toBe(0.75);
    expect(pts[2].y).toBe(0.25);
  });
  it("centres a single point", () => {
    expect(seriesToPoints([5], { min: 0, max: 10 })[0]).toEqual({ x: 0.5, y: 0.5 });
    expect(indexToX(0, 1)).toBe(0.5);
    expect(indexToX(3, 4)).toBe(1);
  });
  it("valueToY survives a zero-span domain", () => {
    expect(Number.isFinite(valueToY(3, { min: 3, max: 3 }))).toBe(true);
  });
});

describe("paths", () => {
  const pts = [
    { x: 0, y: 1 },
    { x: 0.5, y: 0 },
    { x: 1, y: 0.5 },
  ];
  it("starts at the first point and draws one cubic per segment", () => {
    const d = smoothPath(pts, 100, 10);
    expect(d.startsWith("M0 10")).toBe(true);
    expect(d.match(/C/g)).toHaveLength(2);
    expect(d.endsWith("100 5")).toBe(true);
  });
  it("draws a flat line for one point and nothing for none", () => {
    expect(smoothPath([{ x: 0.5, y: 0.5 }], 100, 10)).toBe("M0 5 L100 5");
    expect(smoothPath([], 100, 10)).toBe("");
    expect(areaPath([], 100, 10)).toBe("");
  });
  it("closes an area down to the baseline", () => {
    const d = areaPath(pts, 100, 10);
    expect(d.endsWith("L100 10 L0 10 Z")).toBe(true);
    expect(areaPath([{ x: 0.5, y: 0.5 }], 100, 10)).toBe("M0 5 L100 5 L100 10 L0 10 Z");
  });
  it("rounds coordinates to two decimals", () => {
    expect(smoothPath([{ x: 0, y: 1 / 3 }, { x: 1, y: 2 / 3 }], 1, 1)).not.toMatch(/\d\.\d{3,}/);
  });
});

describe("nearestIndex", () => {
  it("snaps a fraction to the closest point and clamps", () => {
    expect(nearestIndex(0.49, 3)).toBe(1);
    expect(nearestIndex(0.2, 3)).toBe(0);
    expect(nearestIndex(-1, 3)).toBe(0);
    expect(nearestIndex(2, 3)).toBe(2);
    expect(nearestIndex(0.7, 1)).toBe(0);
    expect(nearestIndex(NaN, 5)).toBe(0);
  });
});

describe("axisIndices", () => {
  it("prints every label when they fit", () => {
    expect(axisIndices(4)).toEqual([0, 1, 2, 3]);
    expect(axisIndices(0)).toEqual([]);
  });
  it("picks an even subset that keeps the first and last", () => {
    const picks = axisIndices(30, 6);
    expect(picks).toHaveLength(6);
    expect(picks[0]).toBe(0);
    expect(picks.at(-1)).toBe(29);
  });
  it("handles a max of one", () => {
    expect(axisIndices(10, 1)).toEqual([9]);
  });
});

describe("clampPercent", () => {
  it("clamps to 0..100 and zeroes non-finite input", () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(140)).toBe(100);
    expect(clampPercent(42.5)).toBe(42.5);
    expect(clampPercent(NaN)).toBe(0);
  });
});
