import Link from "next/link";
import { Logo } from "@/components/docs/logo";
import { LLMS_TXT } from "@/lib/paths";
import { REPO_URL } from "@/lib/site";

const nav = [
  { href: "/docs", label: "Docs" },
  { href: "/docs#components", label: "Components" },
  { href: "/docs/polish", label: "Polish" },
] as const;

export function SiteHeader() {
  return (
    <header className="material-regular sticky top-0 z-40 border-b border-[var(--hm-rule)]">
      <div className="site-container flex flex-wrap items-center gap-x-6 text-[0.9375rem] sm:h-16 sm:flex-nowrap lg:gap-x-8">
        <Link
          href="/"
          className="inline-flex h-14 items-center gap-2.5 font-heading text-lg font-semibold tracking-tight sm:h-auto lg:text-xl"
        >
          <Logo className="size-8 lg:size-9" />
          <span>dxbh-ui</span>
        </Link>
        <nav
          aria-label="Primary"
          className="order-last -mx-1 flex h-11 w-full items-center gap-1 overflow-x-auto border-t border-[var(--hm-rule)] text-muted-foreground sm:order-none sm:mx-0 sm:h-auto sm:w-auto sm:gap-5 sm:border-t-0 lg:gap-7"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex h-11 shrink-0 items-center px-1 hover:text-foreground sm:h-auto sm:px-0"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <a
            href={LLMS_TXT}
            className="inline-flex h-9 items-center justify-center rounded-[var(--hm-radius-key)] border border-[var(--hm-rule)] bg-[var(--hm-key-face)] px-3.5 font-mono text-[0.8125rem] font-medium text-foreground shadow-[var(--hm-shadow-key)] transition-transform duration-(--duration-press) ease-out hover:bg-background active:translate-y-px active:shadow-[var(--hm-shadow-key-press)]"
          >
            LLM.txt
          </a>
          <a href={REPO_URL} className="text-muted-foreground hover:text-foreground">
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}
