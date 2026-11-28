import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SnapRail } from "@/registry/dxbh-ui/ui/snap-rail/snap-rail";

// jsdom has no layout: give the viewport, track and slides real geometry.
const VIEWPORT = 300;
const SLIDE = 100;
const GAP = 10;
const GUTTER = 20;

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

let reduced = true;
beforeEach(() => {
  reduced = true;
  window.matchMedia = vi.fn(() => ({
    matches: reduced,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.getAttribute("aria-roledescription") === null && this.tabIndex === 0 ? VIEWPORT : 0;
  });
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
    const n = this.children.length;
    return GUTTER * 2 + n * SLIDE + (n - 1) * GAP;
  });
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    const parent = this.parentElement;
    if (!parent || this.getAttribute("aria-roledescription") !== "slide") return 0;
    return GUTTER + Array.from(parent.children).indexOf(this) * (SLIDE + GAP);
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(() => SLIDE);
});
afterEach(() => vi.restoreAllMocks());

const renderRail = (props: Partial<Parameters<typeof SnapRail>[0]> = {}) =>
  render(
    <SnapRail label="Featured" gutter={GUTTER} gap={GAP} {...props}>
      {Array.from({ length: 6 }, (_, i) => (
        <button key={i} type="button">
          Card {i + 1}
        </button>
      ))}
    </SnapRail>,
  );

const track = () => screen.getByRole("group", { name: /use arrow keys/ }).firstElementChild as HTMLElement;
const offset = () => Number(/translate3d\((-?[\d.]+)px/.exec(track().style.transform)?.[1] ?? 0);

describe("SnapRail", () => {
  it("renders a labelled carousel with one slide per child", () => {
    renderRail();
    expect(screen.getByRole("region", { name: "Featured" })).toHaveAttribute("aria-roledescription", "carousel");
    const slides = screen.getAllByRole("group", { name: /of 6$/ });
    expect(slides).toHaveLength(6);
    expect(slides[0]).toHaveAttribute("aria-roledescription", "slide");
  });

  it("collapses clamped snap points so Next disables at the real end", () => {
    // Track 680px in a 300px viewport: offsets 0, -110, -220, -330, -390 (last two clamp to -390).
    renderRail();
    expect(screen.getByText("1 / 5")).toBeInTheDocument();
    const prev = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    expect(prev).toBeDisabled();
    for (let i = 0; i < 4; i++) fireEvent.click(next);
    expect(next).toBeDisabled();
    expect(offset()).toBe(-390);
    expect(screen.getByRole("status")).toHaveTextContent("Position 5 of 5");
  });

  it("moves with arrow keys, Home and End, and reports the index", () => {
    const onIndexChange = vi.fn();
    renderRail({ onIndexChange });
    const viewport = screen.getByRole("group", { name: /use arrow keys/ });
    fireEvent.keyDown(viewport, { key: "ArrowRight" });
    expect(offset()).toBe(-110);
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(viewport, { key: "End" });
    expect(offset()).toBe(-390);
    fireEvent.keyDown(viewport, { key: "ArrowLeft" });
    expect(offset()).toBe(-330);
    fireEvent.keyDown(viewport, { key: "Home" });
    expect(offset()).toBe(0);
  });

  it("ignores arrow keys that start inside a slide's own control", () => {
    renderRail();
    fireEvent.keyDown(screen.getByRole("button", { name: "Card 2" }), { key: "ArrowRight" });
    expect(offset()).toBe(0);
  });

  it("brings an off-screen slide into view when it receives focus", () => {
    renderRail();
    act(() => screen.getByRole("button", { name: "Card 5" }).focus());
    expect(offset()).toBe(-390);
  });

  it("fades only the edges that have more content past them", () => {
    renderRail();
    const viewport = screen.getByRole("group", { name: /use arrow keys/ });
    expect(viewport.parentElement!.style.maskImage).toMatch(/^linear-gradient\(to right, rgb\(0, 0, 0\)/);
    expect(viewport.parentElement!.style.maskImage).toMatch(/transparent\)$/);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(viewport.parentElement!.style.maskImage).toMatch(/^linear-gradient\(to right, transparent/);
    fireEvent.keyDown(viewport, { key: "End" });
    expect(viewport.parentElement!.style.maskImage).toMatch(/rgb\(0, 0, 0\)\)$/);
  });

  it("drags 1:1, ignores a second pointer, and does not click what was under the finger", () => {
    const onCardClick = vi.fn();
    render(
      <SnapRail label="Featured" gutter={GUTTER} gap={GAP}>
        {Array.from({ length: 6 }, (_, i) => (
          <button key={i} type="button" onClick={onCardClick}>
            Card {i + 1}
          </button>
        ))}
      </SnapRail>,
    );
    const viewport = screen.getByRole("group", { name: /use arrow keys/ });
    fireEvent.pointerDown(viewport, { pointerId: 1, button: 0, clientX: 200, clientY: 50 });
    fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 180, clientY: 50 }); // past hysteresis
    fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 140, clientY: 50 });
    expect(offset()).toBe(-40);
    // A second finger lands and moves: nothing happens.
    fireEvent.pointerDown(viewport, { pointerId: 2, button: 0, clientX: 20, clientY: 50 });
    fireEvent.pointerMove(viewport, { pointerId: 2, clientX: 0, clientY: 50 });
    expect(offset()).toBe(-40);
    fireEvent.pointerUp(viewport, { pointerId: 1, clientX: 140, clientY: 50 });
    // Reduced motion: settles instantly on the nearest snap.
    expect(offset()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Card 1" }));
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("hides controls when everything fits", () => {
    render(
      <SnapRail label="Short" gutter={GUTTER} gap={GAP}>
        <div>One</div>
      </SnapRail>,
    );
    expect(screen.queryByRole("button", { name: "Next" })).not.toBeInTheDocument();
  });
});
