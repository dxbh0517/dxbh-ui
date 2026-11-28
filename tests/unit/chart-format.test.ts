import { describe, expect, it } from "vitest";
import { changeDirection, EMPTY_VALUE, formatChange, formatValue, percentChange } from "@/registry/dxbh-ui/lib/chart-format";

describe("formatValue", () => {
  it("formats each kind", () => {
    expect(formatValue(1234.567)).toBe("1,234.57");
    expect(formatValue(1234.567, "integer")).toBe("1,235");
    expect(formatValue(48200, "compact")).toBe("48.2K");
    expect(formatValue(4200, "currency")).toBe("$4,200");
    expect(formatValue(12.345, "percent")).toBe("12.3%");
    expect(formatValue(3, "percent")).toBe("3.0%");
    expect(formatValue(1.5, "multiplier")).toBe("1.50×");
  });
  it("respects locale and currency", () => {
    expect(formatValue(4200, "currency", { currency: "EUR" })).toBe("€4,200");
    expect(formatValue(1234.5, "number", { locale: "de-DE" })).toBe("1.234,5");
  });
  it("prints a placeholder for values it can't show honestly", () => {
    expect(formatValue(NaN)).toBe(EMPTY_VALUE);
    expect(formatValue(Infinity, "currency")).toBe(EMPTY_VALUE);
  });
});

describe("percentChange", () => {
  it("computes the change against the previous magnitude", () => {
    expect(percentChange(110, 100)).toBeCloseTo(10);
    expect(percentChange(90, 100)).toBeCloseTo(-10);
    expect(percentChange(-50, -100)).toBeCloseTo(50);
  });
  it("returns null when there is nothing to compare against", () => {
    expect(percentChange(10, 0)).toBeNull();
    expect(percentChange(NaN, 10)).toBeNull();
  });
});

describe("formatChange and changeDirection", () => {
  it("prints the magnitude only; the arrow carries the sign", () => {
    expect(formatChange(-12.44)).toBe("12.4%");
    expect(formatChange(3, 0)).toBe("3%");
    expect(formatChange(NaN)).toBe(EMPTY_VALUE);
  });
  it("names the direction", () => {
    expect(changeDirection(2)).toBe("up");
    expect(changeDirection(-0.1)).toBe("down");
    expect(changeDirection(0)).toBe("flat");
    expect(changeDirection(null)).toBe("flat");
  });
});
