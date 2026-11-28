"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ErrorState } from "@/registry/dxbh-ui/ui/page-states/page-states";

// Error boundaries are Client Components, so they can't export `metadata`.
// React 19 hoists the <title> and <meta> below into <head>. Crawlers that hit
// a real failure get a 500 from the server; the /og/500 card exists for any
// surface that needs a share image for that state.
export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="space-y-6">
      <title>Something went wrong · dxbh-ui</title>
      <meta name="robots" content="noindex, nofollow" />
      <ErrorState
        title="Something went wrong"
        message={
          <>
            This page hit an unexpected error. Trying again usually fixes it.
            {error.digest ? (
              <>
                {" "}
                Reference <code className="font-mono">{error.digest}</code>.
              </>
            ) : null}
          </>
        }
        onRetry={retry}
      />
      <p className="text-center text-sm text-muted-foreground">
        Or go back to the{" "}
        <Link href="/" className="underline underline-offset-4 hover:text-foreground">
          component catalog
        </Link>
        .
      </p>
    </div>
  );
}
