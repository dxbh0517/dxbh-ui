import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RatingDisplay, StarRating, ratingText, snapRating } from "@/registry/dxbh-ui/ui/star-rating/star-rating";

// The track is 100px wide starting at x = 0.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40, x: 0, y: 0, toJSON: () => ({}),
  } as DOMRect);
});

const pointer = (type: string, el: Element, clientX: number, extra: Record<string, unknown> = {}) =>
  fireEvent[type as "pointerDown"](el, { clientX, pointerId: 1, button: 0, pointerType: "touch", ...extra });

describe("snapRating / ratingText", () => {
  it("snaps up onto the step grid and clamps", () => {
    expect(snapRating(3.2, 5, 0.5)).toBe(3.5);
    expect(snapRating(0, 5, 0.5)).toBe(0.5);
    expect(snapRating(9, 5, 1)).toBe(5);
    expect(snapRating(2.0, 5, 1)).toBe(2);
  });
  it("pluralises", () => {
    expect(ratingText(1)).toBe("1 star");
    expect(ratingText(3.5)).toBe("3.5 stars");
  });
});

describe("StarRating", () => {
  it("is an ARIA slider with a text value", () => {
    render(<StarRating label="Rating" defaultValue={3.5} />);
    const slider = screen.getByRole("slider", { name: "Rating" });
    expect(slider).toHaveAttribute("aria-valuemin", "0.5");
    expect(slider).toHaveAttribute("aria-valuemax", "5");
    expect(slider).toHaveAttribute("aria-valuenow", "3.5");
    expect(slider).toHaveAttribute("aria-valuetext", "3.5 stars");
  });

  it("says Not rated when empty", () => {
    render(<StarRating label="Rating" />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Not rated");
  });

  it("scrubs 1:1 and commits once, on pointer-up", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Rating" onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    pointer("pointerDown", slider, 15);
    pointer("pointerMove", slider, 55);
    pointer("pointerMove", slider, 75);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider).toHaveAttribute("data-scrubbing", "true");
    pointer("pointerUp", slider, 75);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(slider).toHaveAttribute("aria-valuenow", "4");
  });

  it("discards the scrub on pointercancel", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Rating" defaultValue={2} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    pointer("pointerDown", slider, 90);
    pointer("pointerCancel", slider, 90);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider).not.toHaveAttribute("data-scrubbing");
  });

  it("ignores a second pointer while scrubbing", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Rating" onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    pointer("pointerDown", slider, 30);
    pointer("pointerMove", slider, 95, { pointerId: 2 });
    pointer("pointerUp", slider, 95, { pointerId: 2 });
    expect(onValueChange).not.toHaveBeenCalled();
    pointer("pointerUp", slider, 30);
    expect(onValueChange).toHaveBeenCalledWith(1.5);
  });

  it("does not preview on touch hover", () => {
    render(<StarRating label="Rating" />);
    const slider = screen.getByRole("slider");
    pointer("pointerMove", slider, 80);
    expect(slider).not.toHaveAttribute("data-scrubbing");
  });

  it("honours max and step", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Score" max={10} step={1} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuemin", "1");
    expect(slider).toHaveAttribute("aria-valuemax", "10");
    pointer("pointerDown", slider, 42);
    pointer("pointerUp", slider, 42);
    expect(onValueChange).toHaveBeenCalledWith(5);
  });

  it("supports the keyboard and clearing", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Rating" defaultValue={3} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(3.5);
    fireEvent.keyDown(slider, { key: "PageDown" });
    expect(onValueChange).toHaveBeenLastCalledWith(2.5);
    fireEvent.keyDown(slider, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    fireEvent.keyDown(slider, { key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith(0.5);
    fireEvent.keyDown(slider, { key: "Delete" });
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(slider).toHaveAttribute("aria-valuetext", "Not rated");
  });

  it("clears with the button, which presses at 0.97", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Rating" defaultValue={4} onValueChange={onValueChange} />);
    const clear = screen.getByRole("button", { name: "Clear Rating" });
    expect(clear.className).toContain("active:scale-[0.97]");
    fireEvent.click(clear);
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("ignores input when disabled", () => {
    const onValueChange = vi.fn();
    render(<StarRating label="Rating" defaultValue={2} disabled onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    pointer("pointerDown", slider, 90);
    pointer("pointerUp", slider, 90);
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider).toHaveAttribute("aria-disabled", "true");
  });

  it("has no per-star animation", () => {
    const { container } = render(<StarRating label="Rating" defaultValue={3} />);
    const slider = screen.getByRole("slider");
    expect(slider.innerHTML).not.toMatch(/transition|animate-|scale-/);
    expect(container.innerHTML).not.toMatch(/transition-all|scale-0(?![.\d])/);
  });
});

describe("RatingDisplay", () => {
  it("fills fractions and names the score", () => {
    const { container } = render(<RatingDisplay value={4.3} />);
    expect(screen.getByRole("img", { name: "4.3 out of 5 stars" })).toBeInTheDocument();
    expect(screen.getByText("4.3")).toHaveClass("tabular-nums");
    const partial = [...container.querySelectorAll<SVGElement>("svg")].find((s) => s.style.clipPath.includes("70"));
    expect(partial).toBeDefined();
  });
});
