"use client";

import { Reveal, RevealGroup } from "@/registry/dxbh-ui/ui/reveal/reveal";

const notes = ["Visible by default", "Scroll-driven first", "Observer fallback", "Still under reduced motion", "Stagger 50ms", "12px, never more"];

export default function RevealDemo() {
  return (
    // Its own scroll box so the view timeline has something to track inside
    // the preview. On a page, the document scroller does this job.
    <div className="h-96 w-full max-w-md overflow-y-auto rounded-xl border bg-background">
      <div className="flex h-72 items-end justify-center pb-6 text-sm text-muted-foreground">Scroll down</div>
      <div className="space-y-10 px-5 pb-24">
        <Reveal className="space-y-2">
          <h3 className="text-lg font-semibold tracking-[-0.01em]">Content that arrives, not appears</h3>
          <p className="text-sm text-muted-foreground">
            Each block rises 12px and fades in as it enters the scroll area, then stays.
          </p>
        </Reveal>
        <RevealGroup as="ul" itemAs="li" className="grid grid-cols-2 gap-3" itemClassName="rounded-lg border bg-card p-3 text-sm">
          {notes.map((note) => (
            <span key={note}>{note}</span>
          ))}
        </RevealGroup>
        <Reveal as="p" className="text-sm text-muted-foreground">
          Turn on Reduce motion: everything is simply there.
        </Reveal>
      </div>
    </div>
  );
}
