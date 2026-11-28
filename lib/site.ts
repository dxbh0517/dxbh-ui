/** Prefer an explicit public origin; on Vercel fall back to the deployment host. */
function resolveSiteUrl(): string {
  const strip = (value: string) => value.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const asHttps = (host: string) => `https://${strip(host)}`;

  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  // Production custom domain / assigned production host (no protocol).
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (process.env.VERCEL_ENV === "production" && production) return asHttps(production);

  // Preview and other Vercel deploys.
  const deployment = process.env.VERCEL_URL?.trim();
  if (deployment) return asHttps(deployment);

  return "http://localhost:3000";
}

/** Where the registry is served. Set NEXT_PUBLIC_SITE_URL in production when possible. */
export const SITE_URL = resolveSiteUrl();
export const REPO_URL = "https://github.com/dxbh0517/dxbh-ui";
export const NAMESPACE = "@dxbh-ui";

export const installCommand = (name: string) => `npx shadcn@latest add ${NAMESPACE}/${name}`;
export const urlInstallCommand = (origin: string, name: string) => `npx shadcn@latest add ${origin}/r/${name}.json`;

export const registriesSnippet = (origin: string) =>
  JSON.stringify({ registries: { [NAMESPACE]: `${origin}/r/{name}.json` } }, null, 2);

/** Show registry imports the way they read after `shadcn add` (default aliases). */
export const toConsumerImports = (source: string) =>
  source
    .replace(/@\/registry\/dxbh-ui\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/dxbh-ui\/lib\//g, "@/lib/")
    .replace(/@\/registry\/dxbh-ui\/hooks\//g, "@/hooks/");
