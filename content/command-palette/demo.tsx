"use client";

import { useState } from "react";
import { FilePlus, Folder, LayoutGrid, Moon, Search, Settings, Users } from "lucide-react";
import { CommandPalette, type CommandGroup } from "@/registry/dxbh-ui/ui/command-palette/command-palette";

const groups: CommandGroup[] = [
  {
    heading: "Navigate",
    items: [
      { id: "overview", label: "Overview", icon: <LayoutGrid />, hint: "Home" },
      { id: "projects", label: "Projects", icon: <Folder /> },
      { id: "members", label: "Members", icon: <Users />, keywords: ["team", "people"] },
      { id: "settings", label: "Settings", icon: <Settings />, shortcut: "⌘," },
    ],
  },
  {
    heading: "Actions",
    items: [
      { id: "new", label: "New document", icon: <FilePlus />, shortcut: "⌘N" },
      { id: "theme", label: "Toggle dark mode", icon: <Moon />, keywords: ["theme", "appearance"] },
      { id: "archive", label: "Archive everything", disabled: true, hint: "Owner only" },
    ],
  },
];

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-64 cursor-pointer items-center gap-2 rounded-lg border bg-background py-1.5 pr-1.5 pl-3 text-left text-sm text-muted-foreground outline-none transition-transform duration-(--duration-press,120ms) ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="flex-1">Search…</span>
        <kbd className="rounded border px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
      </button>
      <p className="text-xs text-muted-foreground">
        Click for motion, press ⌘K or / for none.{" "}
        <span aria-live="polite" className="tabular-nums">
          {last ? `Ran “${last}”.` : ""}
        </span>
      </p>
      <CommandPalette
        groups={groups}
        open={open}
        onOpenChange={setOpen}
        onSelect={(item) => setLast(item.label)}
      />
    </div>
  );
}
