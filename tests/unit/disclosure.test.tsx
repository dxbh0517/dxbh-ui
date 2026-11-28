import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Disclosure, DisclosureGroup } from "@/registry/dxbh-ui/ui/disclosure/disclosure";

beforeEach(() => {
  vi.useFakeTimers();
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(() => vi.useRealTimers());

const details = (summary: string) => screen.getByText(summary).closest("details") as HTMLDetailsElement;
// A mouse click has detail 1; keyboard activation has detail 0.
const click = (summary: string, detail = 1) => act(() => void fireEvent.click(screen.getByText(summary), { detail }));
const settle = () => act(() => void vi.advanceTimersByTime(400));

describe("Disclosure", () => {
  it("server-renders native details with the answer in the markup", () => {
    const html = renderToString(
      <Disclosure summary="Question" defaultOpen>
        <a href="/x">Answer link</a>
      </Disclosure>,
    );
    expect(html).toContain("<details");
    expect(html).toMatch(/<details[^>]*open=""/);
    expect(html).toContain("<summary");
    expect(html).toContain('href="/x"');
  });

  it("opens and closes with an animation, flipping state immediately", () => {
    const onOpenChange = vi.fn();
    render(<Disclosure summary="Q" onOpenChange={onOpenChange}>A</Disclosure>);
    const el = details("Q");
    expect(el.open).toBe(false);

    click("Q");
    expect(el.open).toBe(true);
    expect(el).toHaveAttribute("data-state", "open");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    const panel = el.querySelector("summary")!.nextElementSibling as HTMLElement;
    expect(panel.style.transition).toContain("height");
    settle();
    expect(panel.style.height).toBe("");

    click("Q");
    // State flips at once (the chevron turns now) but [open] stays until the close finishes.
    expect(el).toHaveAttribute("data-state", "closed");
    expect(el.open).toBe(true);
    settle();
    expect(el.open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("reverses when clicked mid-close", () => {
    render(<Disclosure summary="Q" defaultOpen>A</Disclosure>);
    const el = details("Q");
    click("Q");
    click("Q");
    settle();
    expect(el.open).toBe(true);
    expect(el).toHaveAttribute("data-state", "open");
  });

  it("toggles instantly from the keyboard", () => {
    render(<Disclosure summary="Q">A</Disclosure>);
    const el = details("Q");
    click("Q", 0);
    expect(el.open).toBe(true);
    const panel = el.querySelector("summary")!.nextElementSibling as HTMLElement;
    expect(panel.style.transition).toBe("");
  });

  it("keeps a group exclusive through the details name", () => {
    render(
      <DisclosureGroup name="faq">
        <Disclosure summary="One" defaultOpen>1</Disclosure>
        <Disclosure summary="Two">2</Disclosure>
      </DisclosureGroup>,
    );
    expect(details("One")).toHaveAttribute("name", "faq");
    expect(details("Two")).toHaveAttribute("name", "faq");

    click("Two");
    expect(details("Two").open).toBe(true);
    expect(details("One")).toHaveAttribute("data-state", "closed");
    settle();
    expect(details("One").open).toBe(false);
    // The name comes back once the sibling has closed.
    expect(details("One")).toHaveAttribute("name", "faq");
  });
});
