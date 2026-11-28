import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CommandPalette,
  PALETTE_EXIT_MS,
  type CommandGroup,
  type CommandPaletteProps,
} from "@/registry/dxbh-ui/ui/command-palette/command-palette";

const groups: CommandGroup[] = [
  {
    heading: "Navigate",
    items: [
      { id: "home", label: "Home" },
      { id: "projects", label: "Projects", keywords: ["work"] },
    ],
  },
  {
    heading: "Actions",
    items: [
      { id: "locked", label: "Locked thing", disabled: true },
      { id: "new", label: "New document", hint: "Create" },
    ],
  },
];

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
});

const press = (key: string, init: KeyboardEventInit = {}, target: Window | Element = window) =>
  act(() => {
    fireEvent.keyDown(target, { key, ...init });
  });

const flushExit = () =>
  act(() => {
    vi.advanceTimersByTime(PALETTE_EXIT_MS);
  });

function Harness(props: Partial<CommandPaletteProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <CommandPalette groups={groups} open={open} onOpenChange={setOpen} {...props} />
    </>
  );
}

describe("CommandPalette", () => {
  it("renders nothing until opened", () => {
    render(<CommandPalette groups={groups} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("toggles with ⌘K and Ctrl+K, and opens with /", () => {
    render(<CommandPalette groups={groups} />);
    press("k", { metaKey: true });
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
    press("k", { ctrlKey: true });
    flushExit();
    expect(screen.queryByRole("dialog")).toBeNull();
    press("/");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("ignores / while typing in another field", () => {
    render(
      <>
        <input aria-label="elsewhere" />
        <CommandPalette groups={groups} />
      </>,
    );
    press("/", {}, screen.getByLabelText("elsewhere"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("skips motion when opened from the keyboard, animates when clicked", () => {
    render(<Harness />);
    // Start from a pointer modality so earlier tests can't leak into this one.
    act(() => {
      fireEvent.pointerDown(document.body);
    });
    press("k", { metaKey: true });
    expect(screen.getByRole("dialog")).toHaveAttribute("data-instant", "true");
    press("Escape", {}, screen.getByRole("combobox"));
    flushExit();

    const trigger = screen.getByRole("button", { name: "Open" });
    act(() => {
      fireEvent.pointerDown(trigger);
      fireEvent.click(trigger);
    });
    const dialog = screen.getByRole("dialog");
    expect(dialog).not.toHaveAttribute("data-instant");
    expect(dialog.className).toContain("starting:scale-[0.96]");
    expect(dialog.className).toContain("duration-150");
    expect(dialog.className).toContain("material-regular");
  });

  it("stays mounted for the exit, then unmounts", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Open" });
    act(() => {
      fireEvent.pointerDown(trigger);
      fireEvent.click(trigger);
    });
    act(() => {
      fireEvent.pointerDown(document.querySelector("[data-slot=command-palette-scrim]")!);
    });
    expect(screen.getByRole("dialog", { hidden: true })).toHaveAttribute("data-state", "closed");
    flushExit();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("focuses the field, locks scroll and returns focus on close", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Open" });
    trigger.focus();
    act(() => fireEvent.click(trigger));
    expect(screen.getByRole("combobox")).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    press("Escape", {}, screen.getByRole("combobox"));
    flushExit();
    expect(document.body.style.overflow).toBe("");
    expect(trigger).toHaveFocus();
  });

  it("groups items and filters by label, hint, keyword and heading", () => {
    render(<CommandPalette groups={groups} defaultOpen />);
    expect(screen.getAllByRole("group")).toHaveLength(2);
    const input = screen.getByRole("combobox");
    act(() => fireEvent.change(input, { target: { value: "work" } }));
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Projects"]);
    expect(screen.getAllByRole("group")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("1 result");
    act(() => fireEvent.change(input, { target: { value: "actions create" } }));
    expect(screen.getAllByRole("option")).toHaveLength(1);
    act(() => fireEvent.change(input, { target: { value: "zzz" } }));
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No results")).toBeInTheDocument();
  });

  it("moves the highlight with arrows, skips disabled rows and wraps", () => {
    render(<CommandPalette groups={groups} defaultOpen />);
    const input = screen.getByRole("combobox");
    const selected = () => screen.getByRole("option", { selected: true }).textContent;
    expect(selected()).toBe("Home");
    press("ArrowDown", {}, input);
    press("ArrowDown", {}, input);
    expect(selected()).toContain("New document");
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { selected: true }).id);
    press("ArrowDown", {}, input);
    expect(selected()).toBe("Home");
    press("ArrowUp", {}, input);
    expect(selected()).toContain("New document");
  });

  it("highlights rows without a transition", () => {
    render(<CommandPalette groups={groups} defaultOpen />);
    for (const option of screen.getAllByRole("option")) {
      expect(option.className).not.toMatch(/transition/);
    }
  });

  it("runs item.onSelect and onSelect on Enter, then closes", () => {
    const itemSelect = vi.fn();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    const withHandler: CommandGroup[] = [{ heading: "G", items: [{ id: "a", label: "Alpha", onSelect: itemSelect }] }];
    render(<CommandPalette groups={withHandler} defaultOpen onSelect={onSelect} onOpenChange={onOpenChange} />);
    press("Enter", {}, screen.getByRole("combobox"));
    expect(itemSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("selects on click and ignores disabled rows", () => {
    const onSelect = vi.fn();
    render(<CommandPalette groups={groups} defaultOpen onSelect={onSelect} closeOnSelect={false} />);
    act(() => fireEvent.click(screen.getByRole("option", { name: "Locked thing" })));
    expect(onSelect).not.toHaveBeenCalled();
    act(() => fireEvent.click(screen.getByRole("option", { name: /Projects/ })));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "projects" }));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-state", "open");
  });

  it("uses renderItem for row contents", () => {
    render(
      <CommandPalette
        groups={groups}
        defaultOpen
        renderItem={(item, { active }) => <span>{`${item.label}${active ? " *" : ""}`}</span>}
      />,
    );
    expect(screen.getByRole("option", { selected: true })).toHaveTextContent("Home *");
  });

  it("traps Tab inside the dialog", () => {
    render(<CommandPalette groups={groups} defaultOpen />);
    const input = screen.getByRole("combobox");
    input.focus();
    press("Tab", {}, input);
    expect(input).toHaveFocus();
  });

  it("never scales from 0 or transitions everything", () => {
    render(<CommandPalette groups={groups} defaultOpen />);
    const html = document.body.innerHTML;
    expect(html).not.toMatch(/scale-0(?![.\d])|transition-all|ease-in(?![-\w])/);
  });
});
