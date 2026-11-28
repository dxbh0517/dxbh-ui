import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState, ErrorState, LoadingState, Skeleton } from "@/registry/dxbh-ui/ui/page-states/page-states";

function mockReducedMotion(matches: boolean) {
  window.matchMedia = vi.fn(() => ({ matches, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  // @ts-expect-error test cleanup
  delete HTMLElement.prototype.animate;
});

describe("page states", () => {
  it("renders an empty state with one action", () => {
    render(<EmptyState title="Nothing here" description="Add one" action={<button type="button">Add</button>} />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("announces errors politely and retries with a plain button", () => {
    const onRetry = vi.fn();
    const { rerender } = render(<ErrorState message="Failed" onRetry={onRetry} />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    const button = screen.getByRole("button", { name: "Try again" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(onRetry).toHaveBeenCalledOnce();

    rerender(<ErrorState message="Failed" onRetry={onRetry} retrying />);
    expect(screen.getByRole("button", { name: "Try again" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Try again" })).toHaveAttribute("aria-busy", "true");
  });

  it("hands the retry to a render prop", () => {
    const onRetry = vi.fn();
    render(
      <ErrorState
        onRetry={onRetry}
        retryLabel="Reload"
        renderAction={(props) => <button {...props} data-custom="" />}
      />,
    );
    const button = screen.getByRole("button", { name: "Reload" });
    expect(button).toHaveAttribute("data-custom");
    fireEvent.click(button);
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("omits the action without onRetry", () => {
    render(<ErrorState />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("labels the loading region", () => {
    mockReducedMotion(false);
    render(<LoadingState label="Loading items" rows={2} />);
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveTextContent("Loading items");
  });

  it("shimmers linearly by transform, and not under reduced motion", () => {
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    HTMLElement.prototype.animate = animate as unknown as typeof HTMLElement.prototype.animate;

    mockReducedMotion(false);
    const { unmount } = render(<Skeleton />);
    expect(animate).toHaveBeenCalledOnce();
    const [frames, options] = animate.mock.calls[0] as unknown as [Keyframe[], KeyframeAnimationOptions];
    expect(Object.keys(frames[0])).toEqual(["transform"]);
    expect(options).toMatchObject({ easing: "linear", iterations: Infinity });
    act(() => unmount());
    expect(cancel).toHaveBeenCalled();

    animate.mockClear();
    mockReducedMotion(true);
    render(<Skeleton />);
    expect(animate).not.toHaveBeenCalled();
  });
});
