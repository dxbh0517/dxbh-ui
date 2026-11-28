// Guards the polish bar and the install contract for everything under
// registry/dxbh-ui. Fails with a list of problems; fix them, don't silence them.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import fg from "fast-glob";
import { ITEM_TYPES, loadContent, loadItems, NAMESPACE, REGISTRY_DIR, ROOT } from "./registry-items";

const problems: string[] = [];
const fail = (where: string, message: string) => problems.push(`${where}: ${message}`);

const loaded = loadItems();
const byName = new Map(loaded.map((l) => [l.item.name, l]));
const owner = new Map<string, string>(); // file path -> item name

// 1. Fragments are well formed and every file exists.
for (const { fragment, item } of loaded) {
  if (!item.name || !/^[a-z0-9-]+$/.test(item.name)) fail(fragment, `invalid name "${item.name}"`);
  if (!ITEM_TYPES.includes(item.type)) fail(fragment, `type must be one of ${ITEM_TYPES.join(", ")}`);
  if (!item.title || !item.description) fail(fragment, "title and description are required");
  if (item.type === "registry:ui") {
    const expected = `${REGISTRY_DIR}/ui/${item.name}/item.json`;
    if (fragment !== expected) fail(fragment, `ui items live at ${expected}`);
  } else if (item.type !== "registry:style" && !fragment.endsWith(`/${item.name}.item.json`)) {
    fail(fragment, `fragment should be named ${item.name}.item.json`);
  }
  if (item.type !== "registry:style" && item.files.length === 0) fail(fragment, "lists no files");
  for (const file of item.files) {
    if (!existsSync(path.join(ROOT, file.path))) fail(fragment, `missing file ${file.path}`);
    if (owner.has(file.path)) fail(fragment, `${file.path} is also listed by ${owner.get(file.path)}`);
    owner.set(file.path, item.name);
  }
  for (const dep of item.registryDependencies ?? []) {
    if (dep.startsWith(`${NAMESPACE}/`) && !byName.has(dep.slice(NAMESPACE.length + 1))) {
      fail(fragment, `registryDependency ${dep} does not exist`);
    }
  }
}

// 2. No orphan sources: every .ts/.tsx under the registry belongs to an item.
for (const file of fg.sync(`${REGISTRY_DIR}/**/*.{ts,tsx,css}`, { cwd: ROOT })) {
  if (file.endsWith(".css")) continue; // the style item ships cssVars, not files
  if (/\.(test|spec)\.tsx?$/.test(file)) continue;
  if (!owner.has(file)) fail(file, "not listed in any item.json");
}

// 3. Polish and portability rules on source text.
type Rule = { pattern: RegExp; message: string; css?: boolean };
const rules: Rule[] = [
  { pattern: /from\s+["']next(\/[^"']*)?["']|import\(\s*["']next\//, message: "registry code must not import next/*" },
  { pattern: /from\s+["']react-icons/, message: "use lucide-react, not react-icons" },
  { pattern: /scale\(\s*0(\.0+)?\s*\)|(^|[\s"'`:])scale-0(?![\d.])/, message: "never animate from scale(0); start at 0.95+", css: true },
  { pattern: /transition-all\b|transition:\s*all\b|transition-property:\s*all\b/, message: "name the properties; never transition all", css: true },
  { pattern: /(^|[\s"'`:])ease-in(?![-\w])/, message: "ease-in feels sluggish; use ease-out (enter/exit) or ease-in-out (move)", css: true },
  { pattern: /cubic-bezier\(\s*0?\.42\s*,\s*0\s*,\s*1\s*,\s*1\s*\)/, message: "that curve is ease-in; use --ease-out", css: true },
  { pattern: /@(radix-ui|base-ui)\//, message: "no Radix/Base UI in dxbh-ui items" },
];

const stripComments = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const sourceFiles = fg.sync(`${REGISTRY_DIR}/**/*.{ts,tsx,css}`, { cwd: ROOT });
for (const file of sourceFiles) {
  const isCss = file.endsWith(".css");
  const text = stripComments(readFileSync(path.join(ROOT, file), "utf8"));
  text.split("\n").forEach((line, i) => {
    for (const rule of rules) {
      if (isCss && !rule.css) continue;
      if (rule.pattern.test(line)) fail(`${file}:${i + 1}`, rule.message);
    }
  });
}

// 4. Imports resolve after install: npm deps are declared, registry imports
//    use the @/registry/dxbh-ui alias (shadcn rewrites it) and map to a declared
//    registryDependency, and relative imports stay inside the item.
const builtins = new Set(["react", "react-dom", "react/jsx-runtime"]);
const pkgName = (spec: string) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
const importRe = /(?:import|export)\s[^"']*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

for (const { fragment, item } of loaded) {
  for (const file of item.files) {
    if (!/\.tsx?$/.test(file.path) || !existsSync(path.join(ROOT, file.path))) continue;
    const text = stripComments(readFileSync(path.join(ROOT, file.path), "utf8"));
    for (const match of text.matchAll(importRe)) {
      const spec = match[1] ?? match[2];
      if (spec.startsWith("../")) {
        fail(file.path, `relative import "${spec}" leaves the item; use @/${REGISTRY_DIR}/...`);
      } else if (spec.startsWith("./")) {
        const target = path.posix.join(path.posix.dirname(file.path), spec);
        if (!item.files.some((f) => f.path.replace(/\.tsx?$/, "") === target.replace(/\.tsx?$/, ""))) {
          fail(file.path, `"${spec}" is not a file of ${item.name}`);
        }
      } else if (spec.startsWith(`@/${REGISTRY_DIR}/`)) {
        const rel = spec.slice(`@/${REGISTRY_DIR}/`.length);
        const dep = loaded.find(({ item: other }) =>
          other.files.some((f) => f.path.replace(/\.tsx?$/, "") === `${REGISTRY_DIR}/${rel}`),
        );
        if (!dep) fail(file.path, `"${spec}" is not a registry file`);
        else if (dep.item.name !== item.name && !(item.registryDependencies ?? []).includes(`${NAMESPACE}/${dep.item.name}`)) {
          fail(fragment, `imports ${spec}; add "${NAMESPACE}/${dep.item.name}" to registryDependencies`);
        }
      } else if (spec.startsWith("@/")) {
        fail(file.path, `"${spec}" points into the docs app; registry code may only import @/${REGISTRY_DIR}/*`);
      } else if (!builtins.has(spec) && !(item.dependencies ?? []).includes(pkgName(spec))) {
        fail(fragment, `imports "${spec}"; add "${pkgName(spec)}" to dependencies`);
      }
    }
  }
}

// 5. The style item and dxbh-ui.css define the same variables.
const style = byName.get("style");
const cssPath = path.join(ROOT, REGISTRY_DIR, "style/dxbh-ui.css");
if (style && existsSync(cssPath)) {
  const css = readFileSync(cssPath, "utf8");
  const inCss = new Set([...css.matchAll(/^\s*--([\w-]+)\s*:/gm)].map((m) => m[1]));
  const inJson = new Set(Object.values(style.item.cssVars ?? {}).flatMap((group) => Object.keys(group)));
  // Colour aliases Tailwind needs in the docs app; shadcn adds these itself.
  for (const alias of ["color-positive", "color-negative"]) inCss.delete(alias);
  for (const v of inCss) if (!inJson.has(v)) fail(style.fragment, `--${v} is in dxbh-ui.css but not in cssVars`);
  for (const v of inJson) if (!inCss.has(v)) fail(style.fragment, `--${v} is in cssVars but not in dxbh-ui.css`);
}

// 6. Every component has docs content, and vice versa.
const content = await loadContent();
const documented = new Set(content.map((c) => c.dir));
for (const { item, fragment } of loaded) {
  if (item.type !== "registry:ui") continue;
  if (!documented.has(item.name)) fail(fragment, `missing content/${item.name}/meta.ts`);
  if (!existsSync(path.join(ROOT, `content/${item.name}/demo.tsx`))) fail(fragment, `missing content/${item.name}/demo.tsx`);
}
for (const { dir, meta } of content) {
  if (!byName.has(dir)) fail(`content/${dir}`, "has no registry item");
  if (meta.sources.some((s) => !/^[0-9a-f]{40}$/.test(s.sha))) fail(`content/${dir}/meta.ts`, "source sha must be a full 40-char commit");
}

// 7. Generated files are current.
const registryJson = path.join(ROOT, "registry.json");
if (!existsSync(registryJson)) fail("registry.json", "missing; run pnpm gen");
else {
  const listed = (JSON.parse(readFileSync(registryJson, "utf8")) as { items: { name: string }[] }).items.map((i) => i.name);
  const expected = loaded.map((l) => l.item.name);
  if (listed.length !== expected.length || expected.some((n) => !listed.includes(n))) {
    fail("registry.json", "out of date; run pnpm gen");
  }
}

if (problems.length) {
  console.error(`registry:check found ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  process.exit(1);
}
console.log(`registry:check: ${loaded.length} items, ${sourceFiles.length} source files, all clear.`);
