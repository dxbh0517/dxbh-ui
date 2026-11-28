import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Countdown, formatRemaining } from "@/registry/dxbh-ui/ui/countdown/countdown";
import { formatRelative, formatUtc, LocalTime, RelativeTime } from "@/registry/dxbh-ui/ui/local-time/local-time";

const START = Date.UTC(2026, 10, 28, 12, 0, 0);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
});
afterEach(() => vi.useRealTimers());

describe("formatUtc", () => {
  it("is deterministic across runtimes", () => {
    const d = new Date(Date.UTC(2026, 0, 5, 0, 7));
    expect(formatUtc(d, "time")).toBe("12:07 AM UTC");
    expect(formatUtc(d, "date")).toBe("Jan 5, 2026");
    expect(formatUtc(d)).toBe("Jan 5, 12:07 AM UTC");
  });
});

describe("LocalTime", () => {
  it("server-renders UTC inside time dateTime", () => {
    const html = renderToString(<LocalTime value="2026-11-30T14:30:00Z" />);
    expect(html).toContain('dateTime="2026-11-30T14:30:00.000Z"');
    expect(html).toContain("Nov 30, 2:30 PM UTC");
  });

  it("swaps to the viewer's local time after hydration", () => {
    render(<LocalTime value="2026-11-30T14:30:00Z" options={{ timeZone: "Asia/Tokyo", hour: "numeric", minute: "2-digit", hour12: false }} locale="en-GB" />);
    expect(screen.getByText("23:30").tagName).toBe("TIME");
  });

  it("renders nothing for an invalid date", () => {
    const { container } = render(<LocalTime value="not a date" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("RelativeTime", () => {
  it("formats and keeps up with the shared minute clock", () => {
    render(<RelativeTime value={START - 5 * 60_000} locale="en" />);
    expect(screen.getByText("5 minutes ago")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByText("6 minutes ago")).toBeInTheDocument();
  });

  it("covers future and present", () => {
    expect(formatRelative(2 * 86_400_000, "en")).toBe("in 2 days");
    expect(formatRelative(10_000, "en")).toBe("now");
  });
});

describe("formatRemaining", () => {
  it("reads naturally at each scale", () => {
    expect(formatRemaining(9 * 86_400_000)).toBe("9d left");
    expect(formatRemaining(30 * 3_600_000)).toBe("1d 6h left");
    expect(formatRemaining(2 * 3_600_000 + 5 * 60_000)).toBe("2h 5m left");
    expect(formatRemaining(10_000)).toBe("1m left");
    expect(formatRemaining(75_000, "second")).toBe("1m 15s left");
    expect(formatRemaining(12_000, "second")).toBe("12s left");
  });
});

describe("Countdown", () => {
  it("server-renders the UTC end date in time dateTime", () => {
    const html = renderToString(<Countdown to="2026-12-01T00:00:00Z" />);
    expect(html).toContain('dateTime="2026-12-01T00:00:00.000Z"');
    expect(html).toContain("Ends Dec 1, 12:00 AM UTC");
    expect(html).toContain("tabular-nums");
  });

  it("counts down, turns urgent, ends and calls onEnd once", () => {
    const onEnd = vi.fn();
    render(<Countdown to={START + 3 * 60_000} onEnd={onEnd} />);
    const time = screen.getByText(/left/).closest("time")!;
    expect(time).toHaveTextContent("3m left");
    expect(time).toHaveAttribute("data-state", "urgent");

    act(() => void vi.advanceTimersByTime(3 * 60_000));
    expect(time).toHaveTextContent("Ended");
    expect(time).toHaveAttribute("data-state", "ended");
    expect(onEnd).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(5 * 60_000));
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("does not call onEnd for a deadline already past", () => {
    const onEnd = vi.fn();
    render(<Countdown to={START - 1000} onEnd={onEnd} />);
    expect(screen.getByText("Ended")).toBeInTheDocument();
    expect(onEnd).not.toHaveBeenCalled();
  });
});
