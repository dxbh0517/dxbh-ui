import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TrendChart } from "@/registry/dxbh-ui/ui/trend-chart/trend-chart";

const labels = ["Jan", "Feb", "Mar", "Apr"];
const values = [10, 20, 15, 30];

const plot = () => screen.getByRole("application");
const tooltip = () => screen.queryByRole("tooltip");

// jsdom has no layout; give the plot a 400px box.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0, top: 0, width: 400, height: 100, right: 400, bottom: 100, x: 0, y: 0, toJSON: () => ({}),
  } as DOMRect);
});
afterEach(() => vi.restoreAllMocks());

describe("TrendChart", () => {
  it("renders a static, labelled image when not interactive", () => {
    render(<TrendChart values={values} ariaLabel="Revenue" interactive={false} />);
    const img = screen.getByRole("img", { name: "Revenue" });
    expect(img).not.toHaveAttribute("tabindex");
  });

  it("shows an empty state and stays inert without data", () => {
    render(<TrendChart values={[]} ariaLabel="Revenue" />);
    expect(screen.getByText("No data for this range yet.")).toBeInTheDocument();
    expect(screen.getByRole("img")).not.toHaveAttribute("tabindex");
  });

  it("follows the pointer with a crosshair and tooltip that never transition their position", () => {
    const { container } = render(<TrendChart values={values} labels={labels} ariaLabel="Revenue" format="integer" />);
    fireEvent.pointerMove(plot(), { clientX: 140, pointerType: "mouse" }); // 0.35 → index 1
    const crosshair = container.querySelector('[data-slot="trend-chart-crosshair"]') as HTMLElement;
    expect(parseFloat(crosshair.style.left)).toBeCloseTo(33.333, 2);
    expect(crosshair.className).not.toMatch(/transition/);
    expect(tooltip()).toHaveTextContent("Feb20");
    expect(screen.getByRole("status")).toHaveTextContent("Feb: 20");

    fireEvent.pointerMove(plot(), { clientX: 400, pointerType: "mouse" });
    expect(tooltip()).toHaveTextContent("Apr30");
    // Flipped to the left of the crosshair near the right edge.
    expect(tooltip()!.className).toContain("-translate-x-[calc(100%+10px)]");
    expect(tooltip()!.className).not.toMatch(/transition-\[?transform|transition-all/);
  });

  it("fades the tooltip in the first time and skips the fade when re-shown soon after", () => {
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    render(<TrendChart values={values} labels={labels} ariaLabel="Revenue" />);

    fireEvent.pointerMove(plot(), { clientX: 10, pointerType: "mouse" });
    expect(tooltip()).toHaveAttribute("data-fade", "true");

    fireEvent.pointerLeave(plot(), { pointerType: "mouse" });
    expect(tooltip()).toBeNull();

    now += 150;
    fireEvent.pointerMove(plot(), { clientX: 10, pointerType: "mouse" });
    expect(tooltip()).not.toHaveAttribute("data-fade");

    fireEvent.pointerLeave(plot(), { pointerType: "mouse" });
    now += 2000;
    fireEvent.pointerMove(plot(), { clientX: 10, pointerType: "mouse" });
    expect(tooltip()).toHaveAttribute("data-fade", "true");
  });

  it("inspects with the arrow keys, Home, End and Escape, without fading", () => {
    const onActiveChange = vi.fn();
    render(<TrendChart values={values} labels={labels} ariaLabel="Revenue" onActiveChange={onActiveChange} />);
    const el = plot();
    act(() => el.focus());
    expect(el).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(el, { key: "ArrowLeft" });
    expect(tooltip()).toHaveTextContent("Apr");
    expect(tooltip()).not.toHaveAttribute("data-fade");
    fireEvent.keyDown(el, { key: "ArrowLeft" });
    expect(tooltip()).toHaveTextContent("Mar");
    fireEvent.keyDown(el, { key: "Home" });
    expect(tooltip()).toHaveTextContent("Jan");
    fireEvent.keyDown(el, { key: "ArrowLeft" });
    expect(tooltip()).toHaveTextContent("Jan");
    fireEvent.keyDown(el, { key: "End" });
    expect(tooltip()).toHaveTextContent("Apr");
    fireEvent.keyDown(el, { key: "Escape" });
    expect(tooltip()).toBeNull();
    expect(onActiveChange.mock.calls.map((c) => c[0])).toEqual([3, 2, 0, 3, null]);
  });

  it("names each series in the readout and draws a legend when there are several", () => {
    render(
      <TrendChart
        series={[
          { key: "a", label: "This year", values: [1, 2] },
          { key: "b", label: "Last year", values: [3, 4] },
        ]}
        labels={["Q1", "Q2"]}
        ariaLabel="Compare"
      />,
    );
    fireEvent.pointerMove(plot(), { clientX: 0, pointerType: "mouse" });
    expect(screen.getByRole("status")).toHaveTextContent("Q1: This year 1, Last year 3");
    expect(screen.getAllByText("Last year").length).toBeGreaterThan(0);
  });
});
