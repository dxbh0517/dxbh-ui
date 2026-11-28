import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Segmented } from "@/registry/dxbh-ui/ui/segmented/segmented";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { value: "c", label: "Gamma" },
  { value: "d", label: "Delta" },
] as const;

describe("Segmented", () => {
  it("is a labelled radiogroup with one checked radio", () => {
    render(<Segmented label="View" options={options} defaultValue="c" />);
    expect(screen.getByRole("radiogroup", { name: "View" })).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(4);
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("aria-checked", "true");
    expect(radios.filter((r) => r.getAttribute("aria-checked") === "true")).toHaveLength(1);
  });

  it("uses a roving tabindex on the selected segment", () => {
    render(<Segmented label="View" options={options} defaultValue="c" />);
    const tabbable = screen.getAllByRole("radio").filter((r) => r.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toHaveTextContent("Gamma");
  });

  it("defaults to the first enabled option", () => {
    render(<Segmented label="View" options={[{ value: "x", label: "X", disabled: true }, { value: "y", label: "Y" }]} />);
    expect(screen.getByRole("radio", { name: "Y" })).toHaveAttribute("aria-checked", "true");
  });

  it("selects on click and never deselects the active segment", () => {
    const onValueChange = vi.fn();
    render(<Segmented label="View" options={options} defaultValue="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Alpha" }));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: "Delta" }));
    expect(onValueChange).toHaveBeenCalledWith("d");
    expect(screen.getByRole("radio", { name: "Delta" })).toHaveAttribute("aria-checked", "true");
  });

  it("moves selection and focus with arrows, skipping disabled and wrapping", () => {
    const onValueChange = vi.fn();
    render(<Segmented label="View" options={options} defaultValue="a" onValueChange={onValueChange} />);
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith("c");
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveFocus();
    fireEvent.keyDown(group, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith("d");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith("a");
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenLastCalledWith("d");
    fireEvent.keyDown(group, { key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith("a");
  });

  it("respects a controlled value", () => {
    const { rerender } = render(<Segmented label="View" options={options} value="a" onValueChange={() => {}} />);
    fireEvent.click(screen.getByRole("radio", { name: "Gamma" }));
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "true");
    rerender(<Segmented label="View" options={options} value="c" onValueChange={() => {}} />);
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("aria-checked", "true");
  });

  it("falls back to a painted selected segment before the thumb is measured", () => {
    render(<Segmented label="View" options={options} defaultValue="a" />);
    expect(screen.getByRole("radio", { name: "Alpha" }).className).toContain("bg-background");
    expect(screen.getByRole("radio", { name: "Gamma" }).className).not.toContain("bg-background");
  });

  it("submits through a hidden input when named", () => {
    const { container } = render(<Segmented label="View" options={options} defaultValue="d" name="view" />);
    expect(container.querySelector('input[type="hidden"][name="view"]')).toHaveValue("d");
  });

  it("slides one thumb with transform and presses at 0.97", () => {
    const { container } = render(<Segmented label="View" options={options} />);
    const thumb = container.querySelector("[data-segmented-thumb]")!;
    // Keyboard and first paint jump; pointer selection slides.
    expect(thumb.className).toContain("transition-none");
    fireEvent.pointerDown(screen.getByRole("radiogroup"));
    fireEvent.click(screen.getByRole("radio", { name: "Delta" }));
    expect(thumb.className).toContain("transition-transform");
    expect(thumb.className).not.toContain("transition-none");
    expect(thumb.className).toContain("duration-200");
    expect(container.innerHTML).not.toMatch(/scale-0(?![.\d])|transition-all/);
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio.className).toContain("active:scale-[0.97]");
      expect(radio.className).toContain("tabular-nums");
    }
  });
});
