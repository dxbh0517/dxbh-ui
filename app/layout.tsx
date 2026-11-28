import type { Metadata } from "next";
import { SiteHeader } from "@/components/docs/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "hone", template: "%s · hone" },
  description: "Polished React components curated from real projects. Install with the shadcn CLI.",
};

// Follow the OS appearance before first paint, and keep following it.
const themeScript = `(() => {
  const m = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => document.documentElement.classList.toggle("dark", m.matches);
  apply();
  m.addEventListener("change", apply);
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10 pb-24 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
