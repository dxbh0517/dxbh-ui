import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TierSlider, tierIndexFor, type Tier } from "@/registry/dxbh-ui/ui/tier-slider/tier-slider";

const tiers: Tier[] = [
  { value: 5, price: 12 },
  { value: 10, price: 20 },
  { value: 25, price: 45 },
  { value: 50, price: "Custom" },
];

describe("tierIndexFor", () => {
  it("snaps up to the tier that covers the value", () => {
    expect(tierIndexFor(tiers, 5)).toBe(0);
    expect(tierIndexFor(tiers, 11)).toBe(2);
    expect(tierIndexFor(tiers, 999)).toBe(3);
    expect(tierIndexFor(tiers, undefined)).toBe(0);
  });
});

describe("TierSlider", () => {
  it("is a native, labelled range over tier indices", () => {
    render(<TierSlider label="Seats" tiers={tiers} defaultValue={10} />);
    const input = screen.getByRole("slider", { name: "Seats" });
    expect(input).toHaveAttribute("type", "range");
    expect(input).toHaveAttribute("min", "0");
    expect(input).toHaveAttribute("max", "3");
    expect(input).toHaveValue("1");
    expect(input).toHaveAttribute("aria-valuetext", "10, $20");
  });

  it("reports the tier on change and updates the readout", () => {
    const onValueChange = vi.fn();
    render(
      <TierSlider label="Seats" tiers={tiers} onValueChange={onValueChange} formatValue={(v) => `${v} seats`} />,
    );
    const input = screen.getByRole("slider");
    fireEvent.change(input, { target: { value: "2" } });
    expect(onValueChange).toHaveBeenCalledWith(25, tiers[2]);
    expect(input).toHaveAttribute("aria-valuetext", "25 seats, $45");
    expect(screen.getAllByText("25 seats")[0]).toHaveClass("tabular-nums");
  });

  it("cross-fades prices with blur and keeps them all mounted", () => {
    const { container } = render(<TierSlider label="Seats" tiers={tiers} defaultValue={25} />);
    const layers = container.querySelectorAll("[aria-hidden] > span.col-start-1");
    expect(layers).toHaveLength(4);
    const active = [...layers].filter((l) => l.hasAttribute("data-active"));
    expect(active).toHaveLength(1);
    expect(active[0]).toHaveTextContent("$45");
    expect(active[0].className).toContain("opacity-100");
    for (const layer of layers) {
      expect(layer.className).toContain("transition-[opacity,filter]");
      if (!layer.hasAttribute("data-active")) expect(layer.className).toContain("blur-[2px]");
    }
  });

  it("swaps instantly for keyboard steps", () => {
    const { container } = render(<TierSlider label="Seats" tiers={tiers} />);
    const input = screen.getByRole("slider");
    fireEvent.keyDown(input, { key: "ArrowRight" });
    fireEvent.change(input, { target: { value: "1" } });
    const active = container.querySelector("[data-active]")!;
    expect(active.className).toContain("transition-none");
    fireEvent.pointerDown(input);
    expect(container.querySelector("[data-active]")!.className).not.toContain("transition-none");
  });

  it("presses the thumb at 0.97 and never transitions all", () => {
    const { container } = render(<TierSlider label="Seats" tiers={tiers} />);
    const input = screen.getByRole("slider");
    expect(input.className).toContain("[&:active::-webkit-slider-thumb]:[transform:scale(0.97)]");
    expect(container.innerHTML).not.toMatch(/transition-all|scale-0(?![.\d])/);
  });

  it("respects a controlled value and submits the tier value", () => {
    const { container, rerender } = render(
      <TierSlider label="Seats" tiers={tiers} value={5} onValueChange={() => {}} name="seats" />,
    );
    const input = screen.getByRole("slider");
    fireEvent.change(input, { target: { value: "3" } });
    expect(input).toHaveValue("0");
    rerender(<TierSlider label="Seats" tiers={tiers} value={50} onValueChange={() => {}} name="seats" />);
    expect(input).toHaveValue("3");
    expect(container.querySelector('input[type="hidden"][name="seats"]')).toHaveValue("50");
  });
});
