"use client";

import { useEffect } from "react";
import { ErrorState } from "@/registry/dxbh-ui/ui/page-states/page-states";
import "./globals.css";

// Replaces the root layout when it fails, so it brings its own document,
// styles, theme and head tags (metadata exports aren't supported here).
const themeScript = `document.documentElement.classList.toggle("dark", matchMedia("(prefers-color-scheme: dark)").matches);`;

export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <head>
        <title>Something went wrong · dxbh-ui</title>
        <meta name="robots" content="noindex, nofollow" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-24 pb-24 sm:px-6">
          <ErrorState
            title="Something went wrong"
            message="dxbh-ui couldn't load this page. Trying again usually fixes it."
            onRetry={retry}
          />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {/* A full reload: the root layout itself failed, so client navigation can't be trusted. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="underline underline-offset-4 hover:text-foreground">
              Back to dxbh-ui
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
