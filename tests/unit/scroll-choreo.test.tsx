import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollChoreo } from "@/registry/dxbh-ui/ui/scroll-choreo/scroll-choreo";

const setMotion = (reduce: boolean) =>
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("no-preference") ? !reduce : reduce && query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    })),
  );

afterEach(() => vi.unstubAllGlobals());

const Section = () => (
  <ScrollChoreo as="section" aria-label="story">
    <h2 data-choreo="rise">Title</h2>
    <div data-choreo="draw" data-testid="rule" />
  </ScrollChoreo>
);

describe("ScrollChoreo", () => {
  it("leaves content untouched under reduced motion", () => {
    setMotion(true);
    render(<Section />);
    expect(screen.getByRole("region", { name: "story" }).tagName).toBe("SECTION");
    expect(screen.getByText("Title").getAttribute("style")).toBeNull();
    expect(screen.getByTestId("rule").getAttribute("style")).toBeNull();
  });

  it("sets initial states with motion allowed and reverts them on unmount", () => {
    setMotion(false);
    const { unmount } = render(<Section />);
    const title = screen.getByText("Title");
    expect(title.style.opacity).toBe("0");
    unmount();
    expect(title.style.opacity).not.toBe("0");
  });

  it("accepts a parent scroll box as a string selector without throwing", () => {
    setMotion(false);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() =>
      render(
        <div id="outer-scroller">
          <ScrollChoreo scroller="#outer-scroller" as="section" aria-label="nested">
            <p data-choreo="rise">Inside</p>
          </ScrollChoreo>
        </div>,
      ),
    ).not.toThrow();
    expect(warn.mock.calls.flat().join(" ")).not.toMatch(/Element not found/i);
    warn.mockRestore();
  });
});
