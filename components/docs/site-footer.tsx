import Link from "next/link";
import { Logo } from "@/components/docs/logo";
import { LLM_TXT_ALIAS, LLMS_FULL_TXT, LLMS_TXT } from "@/lib/paths";
import { REPO_URL } from "@/lib/site";

const primary = [
  { href: "/docs", label: "Docs" },
  { href: "/docs#components", label: "Components" },
  { href: "/docs/polish", label: "Polish" },
] as const;

const agents = [
  { href: LLMS_TXT, label: "llms.txt" },
  { href: LLM_TXT_ALIAS, label: "LLM.txt" },
  { href: LLMS_FULL_TXT, label: "llms-full.txt" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--hm-rule)] bg-[var(--hm-paper-2)]">
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight">
            <Logo />
            <span>dxbh-ui</span>
          </Link>
          <p className="max-w-sm text-sm text-muted-foreground text-pretty">
            Polished React components for the shadcn CLI. Install the source and own it.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Browse</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {primary.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={REPO_URL} className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                GitHub
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">For agents</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {agents.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="font-mono text-[0.8125rem] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--hm-rule)]">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Source on GitHub under MIT-friendly registry terms for the components you install.</p>
          <a
            href={LLMS_TXT}
            className="inline-flex h-8 items-center justify-center rounded-[var(--hm-radius-key)] border border-[var(--hm-rule)] bg-[var(--hm-key-face)] px-3 font-mono text-[0.75rem] text-foreground shadow-[var(--hm-shadow-key)] transition-transform duration-(--duration-press) ease-out hover:bg-background active:translate-y-px active:shadow-[var(--hm-shadow-key-press)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            LLM.txt
          </a>
        </div>
      </div>
    </footer>
  );
}
