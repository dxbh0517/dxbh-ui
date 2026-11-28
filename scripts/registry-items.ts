// Shared loading for gen.ts and check-registry.ts. Item fragments live next to
// their source: `registry/dxbh-ui/ui/<slug>/item.json` for components and
// `registry/dxbh-ui/{lib,hooks}/<name>.item.json` for flat files. Paths inside a
// fragment are relative to the fragment.

import fg from "fast-glob";
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ItemMeta, Source } from "../content/types";

export const ROOT = path.resolve(import.meta.dirname, "..");
export const REGISTRY_DIR = "registry/dxbh-ui";
export const NAMESPACE = "@dxbh-ui";

export const ITEM_TYPES = ["registry:style", "registry:lib", "registry:hook", "registry:ui"] as const;
type ItemType = (typeof ITEM_TYPES)[number];

export type RegistryFile = { path: string; type: string; target?: string };

export type RegistryItem = {
  name: string;
  type: ItemType;
  title: string;
  description: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
  cssVars?: Record<string, Record<string, string>>;
  css?: Record<string, unknown>;
  meta?: { sources?: Source[] } & Record<string, unknown>;
};

export type LoadedItem = {
  /** Repo-relative path of the fragment. */
  fragment: string;
  item: RegistryItem;
};

const posix = (p: string) => p.split(path.sep).join("/");

export function loadItems(): LoadedItem[] {
  const fragments = fg.sync([`${REGISTRY_DIR}/**/item.json`, `${REGISTRY_DIR}/**/*.item.json`], {
    cwd: ROOT,
  });
  return fragments.sort().map((fragment) => {
    const raw = JSON.parse(readFileSync(path.join(ROOT, fragment), "utf8")) as RegistryItem;
    const dir = path.posix.dirname(fragment);
    return {
      fragment,
      item: {
        ...raw,
        files: (raw.files ?? []).map((f) => ({ ...f, path: posix(path.posix.join(dir, f.path)) })),
      },
    };
  });
}

const typeOrder = (t: string) => ITEM_TYPES.indexOf(t as ItemType);

export function sortItems<T extends { item: RegistryItem }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => typeOrder(a.item.type) - typeOrder(b.item.type) || a.item.name.localeCompare(b.item.name),
  );
}

export type LoadedMeta = { dir: string; meta: ItemMeta };

export async function loadContent(): Promise<LoadedMeta[]> {
  const files = fg.sync("content/*/meta.ts", { cwd: ROOT }).sort();
  const out: LoadedMeta[] = [];
  for (const file of files) {
    const mod = (await import(pathToFileURL(path.join(ROOT, file)).href)) as { meta?: ItemMeta };
    if (!mod.meta) throw new Error(`${file} must export \`meta\` (use defineMeta).`);
    out.push({ dir: path.posix.basename(path.posix.dirname(file)), meta: mod.meta });
  }
  return out;
}
