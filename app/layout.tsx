import type { Metadata } from "next";
import { Familjen_Grotesk, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";
import { JsonLd } from "@/components/seo/json-ld";
import { LLMS_TXT } from "@/lib/paths";
import { authorshipWebsiteJsonLd, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-familjen",
  display: "swap",
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const UMAMI_HOST = "https://umami.elshazly.dev";
const UMAMI_WEBSITE_ID = "b89369e3-27cb-4154-baf1-98138db4d02a";

// Shared defaults. Each page sets its own canonical and og:url (so nothing
// inherits the home canonical), and opengraph-image files supply the cards.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s · dxbh-ui" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [
    { name: "Omar ElShazly", url: "https://www.elshazly.dev/" },
    { name: "Omar ElShazly", url: "https://moments.photos" },
  ],
  creator: "Omar ElShazly",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* authors.url already emits <link rel="author">; rel=me is separate. */}
        <link rel="me" href="https://www.elshazly.dev/" />
        <link rel="me" href="https://moments.photos" />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <JsonLd data={authorshipWebsiteJsonLd()} />
        <p className="border-b border-[var(--hm-rule)] bg-[var(--color-accent-wash)] px-4 py-2 text-center text-sm text-[var(--color-ink-2)] sm:px-6">
          For agents:{" "}
          <a href={LLMS_TXT} className="font-mono text-[var(--color-signal)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
            {LLMS_TXT}
          </a>
        </p>
        <SiteHeader />
        <main className="site-container flex-1 pt-10 pb-24 has-[[data-bleed]]:max-w-none has-[[data-bleed]]:px-0 has-[[data-bleed]]:pt-0">{children}</main>
        <SiteFooter />
        <Script
          defer
          src={`${UMAMI_HOST}/script.js`}
          data-website-id={UMAMI_WEBSITE_ID}
          strategy="afterInteractive"
        />
        <Script
          defer
          src={`${UMAMI_HOST}/recorder.js`}
          data-website-id={UMAMI_WEBSITE_ID}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
