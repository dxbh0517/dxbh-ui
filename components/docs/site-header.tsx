import Link from "next/link";
import { Logo } from "@/components/docs/logo";
import { REPO_URL } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="material-regular sticky top-0 z-40">
      <div className="mx-auto flex h-12 w-full max-w-5xl items-center gap-6 px-4 text-sm sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          <span>dxbh-ui</span>
        </Link>
        <nav className="flex items-center gap-4 text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Components
          </Link>
          <Link href="/docs/polish" className="hover:text-foreground">
            Polish
          </Link>
        </nav>
        <a href={REPO_URL} className="ml-auto text-muted-foreground hover:text-foreground">
          GitHub
        </a>
      </div>
    </header>
  );
}
