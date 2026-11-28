import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "@/registry/dxbh-ui/ui/sparkline/sparkline";
import { Delta } from "@/registry/dxbh-ui/ui/delta/delta";
import { Meter } from "@/registry/dxbh-ui/ui/meter/meter";
import { Stat, StatStrip } from "@/registry/dxbh-ui/ui/stat/stat";
import { Panel, PanelHeading, PanelSection } from "@/registry/dxbh-ui/ui/panel/panel";

describe("Sparkline", () => {
  it("renders nothing without finite data", () => {
    const { container } = render(<Sparkline values={[NaN]} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("is hidden from assistive tech unless labelled", () => {
    const { container, rerender } = render(<Sparkline values={[1, 2, 3]} />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    rerender(<Sparkline values={[1, 2, 3]} ariaLabel="Rising" />);
    expect(screen.getByRole("img", { name: "Rising" })).toBeInTheDocument();
  });
  it("uses the shared tone tokens and places the marker on the last point", () => {
    const { container } = render(<Sparkline values={[1, 3]} tone="positive" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("text-positive");
    const dot = root.querySelector("span") as HTMLElement;
    expect(dot.style.left).toBe("100%");
  });
});

describe("Delta", () => {
  it("speaks the direction and follows it for tone by default", () => {
    const { container } = render(<Delta dir="down" value="3.1%" />);
    expect(container).toHaveTextContent("Down3.1%");
    expect(container.firstElementChild).toHaveClass("text-negative", "tabular-nums");
  });
  it("keeps sentiment separate from direction", () => {
    const { container } = render(<Delta dir="down" value="8%" tone="positive" />);
    expect(container.firstElementChild).toHaveClass("text-positive");
  });
  it("supports flat and localised labels", () => {
    const { container } = render(<Delta dir="flat" labels={{ flat: "Unverändert" }} />);
    expect(container.firstElementChild).toHaveClass("text-muted-foreground");
    expect(container).toHaveTextContent("Unverändert");
  });
});

describe("Meter", () => {
  it("is a labelled meter with a clamped value", () => {
    render(<Meter value={140} label="Budget" />);
    const meter = screen.getByRole("meter", { name: "Budget" });
    expect(meter).toHaveAttribute("aria-valuenow", "100");
    expect(meter).toHaveAttribute("aria-valuetext", "100%");
  });
  it("fills with scaleX from the left, never a width", () => {
    const { container } = render(<Meter value={25} marker={60} />);
    const fill = container.querySelector('[data-slot="meter-fill"]') as HTMLElement;
    expect(fill.style.transform).toBe("scaleX(0.25)");
    expect(fill.style.width).toBe("");
    expect(fill).toHaveClass("origin-left", "transition-transform", "motion-reduce:transition-none");
    const marker = container.querySelector('[data-slot="meter-marker"]') as HTMLElement;
    expect(marker.style.left).toBe("60%");
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("Stat", () => {
  const figure = (container: HTMLElement) => container.querySelector('[data-slot="stat"] p:nth-of-type(2) > span') as HTMLElement;

  it("renders label, tabular figure, delta and hint", () => {
    const { container } = render(<Stat label="Visitors" value="1,204" delta={{ dir: "up", value: "9%" }} hint="of 2,000" />);
    expect(screen.getByText("Visitors")).toBeInTheDocument();
    expect(figure(container)).toHaveTextContent("1,204");
    expect(figure(container).parentElement).toHaveClass("tabular-nums");
    expect(container).toHaveTextContent("Up9%");
    expect(container).toHaveTextContent("of 2,000");
  });

  it("does not tick on first paint, only on client updates, in the direction it moved", () => {
    const { container, rerender } = render(<Stat label="Count" value={10} />);
    expect(figure(container)).not.toHaveAttribute("data-tick");
    rerender(<Stat label="Count" value={10} />);
    expect(figure(container)).not.toHaveAttribute("data-tick");

    rerender(<Stat label="Count" value={12} />);
    expect(figure(container)).toHaveAttribute("data-tick", "true");
    expect(figure(container).className).toContain("starting:translate-y-[0.3em]");

    rerender(<Stat label="Count" value={4} />);
    expect(figure(container).className).toContain("starting:-translate-y-[0.3em]");
  });

  it("StatStrip renders every item", () => {
    render(
      <StatStrip
        items={[
          { label: "A", value: "1" },
          { label: "B", value: "2" },
        ]}
      />,
    );
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
  });
});

describe("Panel", () => {
  it("stacks sections and renders a heading with meta", () => {
    render(
      <Panel data-testid="panel">
        <PanelSection>
          <PanelHeading title="Report" meta="Nov" />
        </PanelSection>
        <PanelSection flush>x</PanelSection>
      </Panel>,
    );
    const panel = screen.getByTestId("panel");
    expect(within(panel).getByRole("heading", { level: 3, name: "Report" })).toBeInTheDocument();
    expect(panel).toHaveTextContent("Nov");
    expect(panel.lastElementChild).not.toHaveClass("px-5");
  });
});

