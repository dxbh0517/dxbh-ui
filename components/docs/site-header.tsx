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
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-4 px-4 text-sm sm:gap-6 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          <span>dxbh-ui</span>
        </Link>
        <nav className="hidden items-center gap-4 text-muted-foreground sm:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <a
            href={LLMS_TXT}
            className="inline-flex h-8 items-center justify-center rounded-[var(--hm-radius-key)] border border-[var(--hm-rule)] bg-[var(--hm-key-face)] px-3 font-mono text-[0.75rem] font-medium text-foreground shadow-[var(--hm-shadow-key)] transition-transform duration-(--duration-press) ease-out hover:bg-background active:translate-y-px active:shadow-[var(--hm-shadow-key-press)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            LLM.txt
          </a>
          <a
            href={REPO_URL}
            className="hidden text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:inline"
          >
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}
