import { act, render, renderHook, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onWindowEvents, useClientValue } from "@/registry/dxbh-ui/hooks/use-client-value";
import { useNow } from "@/registry/dxbh-ui/hooks/use-now";
import { prefersReducedMotion, useReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";
import { releaseVelocity } from "@/registry/dxbh-ui/hooks/use-snap-track";

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const mql = {
    matches,
    media: "(prefers-reduced-motion: reduce)",
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  };
  window.matchMedia = vi.fn(() => mql) as unknown as typeof window.matchMedia;
  return {
    set(value: boolean) {
      mql.matches = value;
      for (const l of listeners) l();
    },
  };
}

describe("useReducedMotion", () => {
  afterEach(() => document.documentElement.removeAttribute("data-reduce-motion"));

  it("reads the media query and follows changes", () => {
    const media = mockMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    act(() => media.set(true));
    expect(result.current).toBe(true);
  });

  it("honours data-reduce-motion on <html>", async () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    await act(async () => {
      document.documentElement.setAttribute("data-reduce-motion", "");
      await Promise.resolve();
    });
    expect(prefersReducedMotion()).toBe(true);
    expect(result.current).toBe(true);
  });

  it("renders false on the server", () => {
    function Probe() {
      return <span>{String(useReducedMotion())}</span>;
    }
    mockMatchMedia(true);
    expect(renderToString(<Probe />)).toContain("false");
  });
});

describe("useClientValue", () => {
  it("uses the server value on the server and read() on the client", () => {
    function Probe() {
      return <span>{useClientValue(() => "client", "server")}</span>;
    }
    expect(renderToString(<Probe />)).toContain("server");
    render(<Probe />);
    expect(screen.getByText("client")).toBeInTheDocument();
  });

  it("re-reads on subscribed window events", () => {
    let value = "a";
    const { result } = renderHook(() => useClientValue(() => value, "server", onWindowEvents("hashchange")));
    expect(result.current).toBe("a");
    value = "b";
    act(() => {
      window.dispatchEvent(new Event("hashchange"));
    });
    expect(result.current).toBe("b");
  });
});

describe("useNow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.400Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("is null on the server", () => {
    function Probe() {
      return <span>{String(useNow())}</span>;
    }
    expect(renderToString(<Probe />)).toContain("null");
  });

  it("floors to the interval and ticks on the boundary", () => {
    const { result } = renderHook(() => useNow(1000));
    const start = Date.parse("2026-01-01T00:00:00.000Z");
    expect(result.current).toBe(start);
    act(() => {
      vi.advanceTimersByTime(599);
    });
    expect(result.current).toBe(start);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(start + 1000);
  });

  it("shares one timer between consumers of the same interval", () => {
    const a = renderHook(() => useNow(1000));
    const b = renderHook(() => useNow(1000));
    expect(vi.getTimerCount()).toBe(1);
    a.unmount();
    expect(vi.getTimerCount()).toBe(1);
    b.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("releaseVelocity", () => {
  it("measures px/s over the last 100ms only", () => {
    const history = [
      { x: 0, t: 0 },
      { x: 100, t: 200 },
      { x: 120, t: 250 },
      { x: 150, t: 300 },
    ];
    // Only t=250 and t=300 fall inside 100ms of t=300: 30px / 50ms = 600px/s.
    expect(releaseVelocity(history, 300)).toBeCloseTo(600, 6);
  });
  it("is zero with fewer than two recent samples", () => {
    expect(releaseVelocity([{ x: 0, t: 0 }], 500)).toBe(0);
  });
});
