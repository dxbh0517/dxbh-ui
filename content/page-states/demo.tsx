"use client";

import { useState } from "react";
import { Inbox } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/registry/dxbh-ui/ui/page-states/page-states";

const states = ["loading", "empty", "error"] as const;
type State = (typeof states)[number];

export default function PageStatesDemo() {
  const [state, setState] = useState<State>("loading");
  const [retrying, setRetrying] = useState(false);

  const retry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      setState("loading");
    }, 900);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div role="group" aria-label="State" className="flex gap-1 self-center rounded-lg bg-muted p-1 text-sm">
        {states.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={state === s}
            onClick={() => setState(s)}
            className="cursor-pointer rounded-md px-3 py-1 capitalize text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            {s}
          </button>
        ))}
      </div>
      {state === "loading" ? <LoadingState label="Loading items" /> : null}
      {state === "empty" ? (
        <EmptyState
          icon={<Inbox />}
          title="Nothing here yet"
          description="Items you add will show up in this list."
          action={
            <button type="button" className="h-9 cursor-pointer rounded-md border px-3 text-sm font-medium transition-transform duration-(--duration-press) ease-out active:scale-[0.97]">
              Add an item
            </button>
          }
        />
      ) : null}
      {state === "error" ? (
        <ErrorState message="We couldn't load this list. Check your connection and try again." onRetry={retry} retrying={retrying} />
      ) : null}
    </div>
  );
}
