import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fitRect, MasonryLightbox, shouldDismiss, type MasonryLightboxItem } from "@/registry/dxbh-ui/ui/masonry-lightbox/masonry-lightbox";

const items: MasonryLightboxItem[] = [
  { src: "/a.jpg", thumb: "/a-s.jpg", alt: "A lake", width: 1200, height: 800, caption: "Lake" },
  { src: "/b.jpg", alt: "A hill", width: 800, height: 1200 },
  { src: "/c.jpg", alt: "A road", width: 1000, height: 1000 },
];

let reduced = true;
beforeEach(() => {
  reduced = true;
  window.matchMedia = vi.fn(() => ({
    matches: reduced,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const dialog = () => screen.queryByRole("dialog");

describe("fitRect", () => {
  it("centres the photo between the bars without upscaling", () => {
    const r = fitRect(1200, 800, 1024, 768);
    expect(r.width).toBeCloseTo(928);
    expect(r.left).toBeCloseTo(48);
    expect(r.top + r.height / 2).toBeCloseTo(56 + (768 - 128) / 2);
    expect(fitRect(200, 100, 1024, 768).width).toBe(200);
  });
});

describe("shouldDismiss", () => {
  it("decides from velocity sign and projected rest, not position alone", () => {
    expect(shouldDismiss(20, 900)).toBe(true); // downward flick from a short pull
    expect(shouldDismiss(300, -600)).toBe(false); // flicked back up from a long pull
    expect(shouldDismiss(150, 0)).toBe(true); // slow release past the threshold
    expect(shouldDismiss(40, 0)).toBe(false);
  });
});

describe("MasonryLightbox", () => {
  it("renders tiles named by their alt text with the item's aspect ratio", () => {
    render(<MasonryLightbox items={items} />);
    expect(screen.getByRole("list", { name: "Photo gallery" })).toBeInTheDocument();
    const tile = screen.getByRole("button", { name: "A lake" });
    expect(tile).toHaveAttribute("aria-haspopup", "dialog");
    expect(tile.style.aspectRatio).toBe("1200 / 800");
    expect(tile.querySelector("img")).toHaveAttribute("src", "/a-s.jpg");
  });

  it("opens a modal dialog, focuses Close, locks scroll and hides the source tile", () => {
    const onOpenChange = vi.fn();
    render(<MasonryLightbox items={items} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    expect(dialog()).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: "A lake" })).toHaveAttribute("data-active", "true");
    expect(screen.getByRole("status")).toHaveTextContent("A lake, photo 1 of 3");
    expect(onOpenChange).toHaveBeenCalledWith(0);
  });

  it("steps with arrow keys and buttons, wrapping around", () => {
    render(<MasonryLightbox items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(screen.getByRole("status")).toHaveTextContent("A road, photo 3 of 3");
    fireEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByRole("status")).toHaveTextContent("A lake, photo 1 of 3");
  });

  it("traps Tab inside the dialog", () => {
    render(<MasonryLightbox items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    const close = screen.getByRole("button", { name: "Close" });
    const next = screen.getByRole("button", { name: "Next photo" });
    next.focus();
    fireEvent.keyDown(next, { key: "Tab" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(next).toHaveFocus();
  });

  it("under reduced motion fades out on Escape, then returns focus to the tile it is showing", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(<MasonryLightbox items={items} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    fireEvent.keyDown(document, { key: "ArrowRight" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(dialog()).toHaveAttribute("data-closing", "true");
    act(() => vi.advanceTimersByTime(250));
    expect(dialog()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "A hill" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
  });

  it("closes on a backdrop tap but not on a tap on the photo", () => {
    vi.useFakeTimers();
    render(<MasonryLightbox items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    fireEvent.click(within(dialog()!).getByRole("img", { name: "A lake" }));
    expect(dialog()).not.toHaveAttribute("data-closing");
    const stage = within(dialog()!).getByRole("img", { name: "A lake" }).parentElement!.parentElement!;
    fireEvent.click(stage);
    expect(dialog()).toHaveAttribute("data-closing", "true");
  });

  it("flies the photo from its tile and back with springs", () => {
    reduced = false;
    vi.useFakeTimers();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { left: 10, top: 20, width: 232, height: 154.67, right: 242, bottom: 174.67, x: 10, y: 20, toJSON() {} } as DOMRect;
    });
    render(<MasonryLightbox items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    const frame = within(dialog()!).getByRole("img", { name: "A lake" }).parentElement!;
    // First paint sits on the tile: a quarter of the open width.
    expect(frame.style.transform).toMatch(/scale\(0\.25\)/);
    act(() => vi.advanceTimersByTime(1500));
    expect(frame.style.transform).toBe("translate3d(0px, 0px, 0px) scale(1)");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    act(() => vi.advanceTimersByTime(100));
    expect(dialog()).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1500));
    expect(dialog()).not.toBeInTheDocument();
  });

  it("swipe down dismisses; a short drag springs back and does not count as a tap", () => {
    vi.useFakeTimers();
    render(<MasonryLightbox items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "A lake" }));
    const stage = within(dialog()!).getByRole("img", { name: "A lake" }).parentElement!.parentElement!;
    const frame = within(dialog()!).getByRole("img", { name: "A lake" }).parentElement!;

    fireEvent.pointerDown(stage, { pointerId: 1, button: 0, clientX: 100, clientY: 100, timeStamp: 0 });
    fireEvent.pointerMove(stage, { pointerId: 1, clientX: 100, clientY: 115, timeStamp: 16 });
    fireEvent.pointerMove(stage, { pointerId: 1, clientX: 100, clientY: 145, timeStamp: 600 });
    expect(frame.style.transform).toContain("30px");
    // A second finger is ignored.
    fireEvent.pointerMove(stage, { pointerId: 2, clientX: 100, clientY: 600, timeStamp: 610 });
    expect(frame.style.transform).toContain("30px");
    fireEvent.pointerUp(stage, { pointerId: 1, clientX: 100, clientY: 145, timeStamp: 1200 });
    fireEvent.click(stage);
    expect(dialog()).not.toHaveAttribute("data-closing");

    fireEvent.pointerDown(stage, { pointerId: 3, button: 0, clientX: 100, clientY: 100, timeStamp: 2000 });
    fireEvent.pointerMove(stage, { pointerId: 3, clientX: 100, clientY: 120, timeStamp: 2016 });
    fireEvent.pointerMove(stage, { pointerId: 3, clientX: 100, clientY: 300, timeStamp: 2400 });
    fireEvent.pointerUp(stage, { pointerId: 3, clientX: 100, clientY: 300, timeStamp: 2800 });
    expect(dialog()).toHaveAttribute("data-closing", "true");
  });
});
