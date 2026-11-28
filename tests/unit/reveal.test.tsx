import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Reveal, RevealGroup } from "@/registry/dxbh-ui/ui/reveal/reveal";

type Callback = (records: { isIntersecting: boolean }[]) => void;
let observers: { cb: Callback; disconnect: ReturnType<typeof vi.fn> }[] = [];

class FakeObserver {
  cb: Callback;
  disconnect = vi.fn();
  constructor(cb: Callback) {
    this.cb = cb;
    observers.push(this);
  }
  observe() {}
  unobserve() {}
  takeRecords() {
    return [];
  }
}

const setMotion = (reduce: boolean) =>
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query.includes("reduce"),
      addEventListener() {},
      removeEventListener() {},
    })),
  );

beforeEach(() => {
  observers = [];
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  vi.stubGlobal("CSS", { supports: () => false });
  setMotion(false);
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("data-reduce-motion");
});

const fire = (i: number, isIntersecting: boolean) => act(() => observers[i].cb([{ isIntersecting }]));

describe("Reveal", () => {
  it("renders content visible by default with its hoisted stylesheet", () => {
    render(<Reveal>Hello</Reveal>);
    const el = screen.getByText("Hello");
    expect(el).toHaveAttribute("data-reveal", "");
    expect(document.querySelector('style[data-href="dxbh-ui-reveal"], style[href="dxbh-ui-reveal"]')?.textContent).toContain(
      "animation-timeline: view()",
    );
  });

  it("hides below-the-fold content, then shows it once on intersect", () => {
    render(<Reveal>Below</Reveal>);
    const el = screen.getByText("Below");
    fire(0, false);
    expect(el).toHaveAttribute("data-reveal", "hidden");
    fire(0, true);
    expect(el).toHaveAttribute("data-reveal", "shown");
    expect(observers[0].disconnect).toHaveBeenCalled();
  });

  it("leaves content that starts on screen alone", () => {
    render(<Reveal>Above</Reveal>);
    fire(0, true);
    expect(screen.getByText("Above")).toHaveAttribute("data-reveal", "");
    expect(observers[0].disconnect).toHaveBeenCalled();
  });

  it("does nothing under reduced motion", () => {
    setMotion(true);
    render(<Reveal>Still</Reveal>);
    expect(observers).toHaveLength(0);
    expect(screen.getByText("Still")).toHaveAttribute("data-reveal", "");
  });

  it("honours data-reduce-motion on <html>", () => {
    document.documentElement.setAttribute("data-reduce-motion", "");
    render(<Reveal>Still</Reveal>);
    expect(observers).toHaveLength(0);
  });

  it("skips JS entirely when view timelines are supported", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    render(<Reveal>Css</Reveal>);
    expect(observers).toHaveLength(0);
  });

  it("renders the requested element and distance", () => {
    render(
      <ul>
        <Reveal as="li" distance={8}>
          Item
        </Reveal>
      </ul>,
    );
    const el = screen.getByText("Item");
    expect(el.tagName).toBe("LI");
    expect(el.style.getPropertyValue("--reveal-distance")).toBe("8px");
  });
});

describe("RevealGroup", () => {
  it("wraps each child with a capped stagger index", () => {
    render(
      <RevealGroup as="ul" itemAs="li" stagger={40}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i}>item {i}</span>
        ))}
      </RevealGroup>,
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(9);
    expect(items[0].style.getPropertyValue("--i")).toBe("0");
    expect(items[2].style.getPropertyValue("--i")).toBe("2");
    expect(items[8].style.getPropertyValue("--i")).toBe("6");
    expect(items[1].style.getPropertyValue("--reveal-stagger")).toBe("40ms");
  });
});
