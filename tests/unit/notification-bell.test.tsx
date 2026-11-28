import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BELL_EXIT_MS,
  NotificationBell,
  type Notification,
} from "@/registry/dxbh-ui/ui/notification-bell/notification-bell";

const items: Notification[] = [
  { id: "1", title: "Review requested", body: "Waiting on you", href: "/review", time: "2m" },
  { id: "2", title: "Export finished", href: "/export" },
  { id: "3", title: "Signed in", read: true },
];

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const bell = () => screen.getByRole("button", { name: "Notifications" });
const toggle = () => act(() => fireEvent.click(bell()));

describe("NotificationBell", () => {
  it("shows the unread count as a badge and a description, keeping the name stable", () => {
    render(<NotificationBell notifications={items} />);
    const badge = document.querySelector("[data-slot=notification-badge]")!;
    expect(badge).toHaveTextContent("2");
    expect(badge.className).toContain("starting:scale-[0.9]");
    expect(bell()).toHaveAccessibleDescription("2 unread");
  });

  it("caps the badge and hides it at zero", () => {
    const { rerender } = render(<NotificationBell notifications={[]} unreadCount={12} />);
    expect(document.querySelector("[data-slot=notification-badge]")).toHaveTextContent("9+");
    rerender(<NotificationBell notifications={[]} unreadCount={0} />);
    expect(document.querySelector("[data-slot=notification-badge]")).toBeNull();
  });

  it("opens a panel that scales from the bell's corner", () => {
    render(<NotificationBell notifications={items} />);
    toggle();
    expect(bell()).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("dialog", { name: "Notifications" });
    expect(panel.className).toContain("origin-top-right");
    expect(panel.className).toContain("duration-150");
    expect(panel.className).toContain("ease-out");
    expect(panel.className).toContain("starting:scale-[0.96]");
  });

  it("uses the start corner when aligned to start", () => {
    render(<NotificationBell notifications={items} align="start" defaultOpen />);
    expect(screen.getByRole("dialog").className).toContain("origin-top-left");
  });

  it("closes on Escape, returning focus, and unmounts after the exit", () => {
    render(<NotificationBell notifications={items} />);
    toggle();
    act(() => {
      fireEvent.keyDown(document, { key: "Escape" });
    });
    expect(bell()).toHaveFocus();
    expect(screen.getByRole("dialog", { hidden: true })).toHaveAttribute("data-state", "closed");
    act(() => {
      vi.advanceTimersByTime(BELL_EXIT_MS);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes on an outside press", () => {
    render(
      <>
        <p>outside</p>
        <NotificationBell notifications={items} defaultOpen />
      </>,
    );
    act(() => {
      fireEvent.pointerDown(screen.getByText("outside"));
    });
    expect(bell()).toHaveAttribute("aria-expanded", "false");
  });

  it("renders links through renderLink and reports the chosen row", () => {
    const onSelect = vi.fn();
    const renderLink = vi.fn(({ href, className, onClick, children }) => (
      <a data-router href={href} className={className} onClick={onClick}>
        {children}
      </a>
    ));
    render(<NotificationBell notifications={items} defaultOpen onSelect={onSelect} renderLink={renderLink} />);
    expect(renderLink).toHaveBeenCalledTimes(2);
    const link = screen.getByRole("link", { name: /Review requested/ });
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("href", "/review");
    act(() => fireEvent.click(link));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }));
    expect(bell()).toHaveAttribute("aria-expanded", "false");
  });

  it("marks unread rows without relying on colour, and offers mark all read", () => {
    const onMarkAllRead = vi.fn();
    render(<NotificationBell notifications={items} defaultOpen onMarkAllRead={onMarkAllRead} />);
    expect(screen.getAllByText("Unread:")).toHaveLength(2);
    act(() => fireEvent.click(screen.getByRole("button", { name: "Mark all read" })));
    expect(onMarkAllRead).toHaveBeenCalledOnce();
  });

  it("shows the empty state", () => {
    render(<NotificationBell notifications={[]} defaultOpen />);
    expect(screen.getByText("You’re all caught up")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mark all read" })).toBeNull();
  });

  it("never scales from 0, uses no brand colour and names its transitions", () => {
    const { container } = render(<NotificationBell notifications={items} defaultOpen />);
    const html = container.innerHTML;
    expect(html).not.toMatch(/scale-0(?![.\d])|transition-all|ease-in(?![-\w])|copper|accent/);
    expect(bell().className).toContain("active:scale-[0.97]");
  });
});
