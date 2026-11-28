/** Where the registry is served. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const REPO_URL = "https://github.com/dxbh0517/hone";
export const NAMESPACE = "@hone";

export const installCommand = (name: string) => `npx shadcn@latest add ${NAMESPACE}/${name}`;
export const urlInstallCommand = (origin: string, name: string) => `npx shadcn@latest add ${origin}/r/${name}.json`;

export const registriesSnippet = (origin: string) =>
  JSON.stringify({ registries: { [NAMESPACE]: `${origin}/r/{name}.json` } }, null, 2);

/** Show registry imports the way they read after `shadcn add` (default aliases). */
export const toConsumerImports = (source: string) =>
  source
    .replace(/@\/registry\/hone\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/hone\/lib\//g, "@/lib/")
    .replace(/@\/registry\/hone\/hooks\//g, "@/hooks/");
