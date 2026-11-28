"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useClientValue } from "@/registry/dxbh-ui/hooks/use-client-value";
import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";
import { cn } from "@/registry/dxbh-ui/lib/utils";
import { installCommand, registriesSnippet, SITE_URL, urlInstallCommand } from "@/lib/site";

const TABS = ["Namespace", "URL", "Manual"] as const;
type Tab = (typeof TABS)[number];

const origin = () => window.location.origin;

export function InstallTabs({
  name,
  files,
  dependencies,
  registryDependencies,
}: {
  name: string;
  files: string[];
  dependencies: string[];
  registryDependencies: string[];
}) {
  const id = useId();
  const [tab, setTab] = useState<Tab>("Namespace");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  // The deployed origin, without a hydration mismatch.
  const site = useClientValue(origin, SITE_URL);

  // Arrow keys move between tabs; selection follows focus with no animation,
  // since this is keyboard-driven and repeated.
  const onKeyDown = (e: KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    const next =
      e.key === "ArrowRight" ? (i + 1) % TABS.length
      : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length
      : e.key === "Home" ? 0
      : e.key === "End" ? TABS.length - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next]);
    refs.current[next]?.focus();
  };

  return (
    <div className="rounded-xl border">
      <div role="tablist" aria-label="Install method" className="flex gap-1 border-b px-2 pt-2" onKeyDown={onKeyDown}>
        {TABS.map((t, i) => (
          <button
            key={t}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`${id}-tab-${i}`}
            aria-selected={tab === t}
            aria-controls={`${id}-panel`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            className={cn(
              "-mb-px border-b-2 border-transparent px-2.5 pb-2 text-sm text-muted-foreground hover:text-foreground",
              tab === t && "border-foreground text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${TABS.indexOf(tab)}`} className="space-y-3 p-4 text-sm">
        {tab === "Namespace" ? (
          <>
            <Line value={installCommand(name)} />
            <p className="text-muted-foreground">
              Add the <code className="font-mono text-foreground">@dxbh-ui</code> registry to <code className="font-mono text-foreground">components.json</code> once:
            </p>
            <Snippet value={registriesSnippet(site)} />
          </>
        ) : tab === "URL" ? (
          <>
            <Line value={urlInstallCommand(site, name)} />
            <p className="text-muted-foreground">No configuration needed. Registry dependencies still resolve through the <code className="font-mono text-foreground">@dxbh-ui</code> namespace.</p>
          </>
        ) : (
          <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
            {dependencies.length > 0 ? (
              <li>
                Install <code className="font-mono text-foreground">{dependencies.join(" ")}</code>.
              </li>
            ) : null}
            {registryDependencies.length > 0 ? (
              <li>
                Add <code className="font-mono text-foreground">{registryDependencies.join(", ")}</code> first.
              </li>
            ) : null}
            <li>
              Copy <code className="font-mono text-foreground">{files.map((f) => f.split("/").pop()).join(", ")}</code> from the source below into your project and update the import paths.
            </li>
          </ol>
        )}
      </div>
    </div>
  );
}

function Line({ value }: { value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/60 py-1 pr-1 pl-3 font-mono text-[13px]">
      <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">{value}</span>
      <CopyButton value={value} label="Copy command" />
    </div>
  );
}

function Snippet({ value }: { value: string }) {
  return (
    <div className="relative rounded-lg bg-muted/60 p-3 font-mono text-[13px]">
      <pre className="overflow-x-auto pr-10">{value}</pre>
      <CopyButton value={value} label="Copy configuration" className="absolute top-1 right-1" />
    </div>
  );
}
