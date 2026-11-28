import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});
afterEach(() => vi.useRealTimers());

const click = async (el: HTMLElement) => {
  await act(async () => {
    fireEvent.click(el);
  });
};

describe("CopyButton", () => {
  it("is a labelled button that never submits a form", () => {
    render(<CopyButton value="x" />);
    const button = screen.getByRole("button", { name: "Copy" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("copies, calls onCopy, and announces through a live region", async () => {
    const onCopy = vi.fn();
    render(<CopyButton value="hello" onCopy={onCopy} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("");
    expect(status).toHaveAttribute("aria-live", "polite");

    await click(screen.getByRole("button"));
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(onCopy).toHaveBeenCalledWith("hello");
    expect(status).toHaveTextContent("Copied");
    expect(screen.getByRole("button")).toHaveAttribute("data-copied", "true");
    // The accessible name does not change while the icon does.
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("resolves a function value at click time", async () => {
    let n = 0;
    render(<CopyButton value={async () => `v${++n}`} />);
    await click(screen.getByRole("button"));
    expect(writeText).toHaveBeenLastCalledWith("v1");
  });

  it("resets after the timeout, and a second copy restarts the timer", async () => {
    render(<CopyButton value="x" timeout={1000} />);
    const button = screen.getByRole("button");
    await click(button);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    await click(button);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(button).toHaveAttribute("data-copied", "true");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(button).not.toHaveAttribute("data-copied");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("reports clipboard failures and stays idle", async () => {
    const error = new Error("denied");
    writeText.mockRejectedValueOnce(error);
    const onCopy = vi.fn();
    const onCopyError = vi.fn();
    render(<CopyButton value="x" onCopy={onCopy} onCopyError={onCopyError} />);
    await click(screen.getByRole("button"));
    expect(onCopy).not.toHaveBeenCalled();
    expect(onCopyError).toHaveBeenCalledWith(error);
    expect(screen.getByRole("button")).not.toHaveAttribute("data-copied");
  });

  it("lets onClick cancel the copy with preventDefault", async () => {
    render(<CopyButton value="x" onClick={(e) => e.preventDefault()} />);
    await click(screen.getByRole("button"));
    expect(writeText).not.toHaveBeenCalled();
  });

  it("never scales an icon to 0 and only animates transform, opacity and filter", () => {
    const { container } = render(<CopyButton value="x" />);
    const html = container.innerHTML;
    expect(html).not.toMatch(/scale-0(?![.\d])|transition-all/);
    const icons = container.querySelectorAll("svg");
    expect(icons).toHaveLength(2);
    for (const icon of icons) {
      expect(icon.getAttribute("class")).toContain("transition-[opacity,filter,transform]");
    }
    expect(screen.getByRole("button").className).toContain("active:scale-[0.97]");
  });
});
