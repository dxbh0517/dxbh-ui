import type { ItemMeta } from "@/content/types";
import { absoluteUrl, docPath, SITE_DESCRIPTION } from "@/lib/seo";
import { NAMESPACE, REPO_URL, installCommand, registriesSnippet, SITE_URL } from "@/lib/site";

type Meta = Pick<ItemMeta, "slug" | "title" | "description" | "tier" | "polishNotes">;
type Foundation = { name: string; description?: string };

const header = () => `# dxbh-ui

> ${SITE_DESCRIPTION}

dxbh-ui is for React and Next.js developers who use shadcn/ui and want finished, accessible interaction components (motion, feedback, empty and error states, data display) without adopting a component library. Every item installs as source code through the shadcn CLI, so you own and edit it.

Install any component by name once the ${NAMESPACE} registry is in components.json:

\`\`\`json
${registriesSnippet(SITE_URL)}
\`\`\`

\`\`\`bash
${installCommand("copy-button")}
\`\`\`
`;

const link = (m: Meta) => `- [${m.title}](${absoluteUrl(docPath(m.slug))}): ${m.description}`;

const guides = () => `## Docs

- [Get started](${absoluteUrl("/docs")}): register ${NAMESPACE}, install a component, browse the catalog.
- [Components](${absoluteUrl("/docs#components")}): every component docs page.
- [Polish bar](${absoluteUrl("/docs/polish")}): the motion, feedback and accessibility rules every component meets.
- [Component catalog](${absoluteUrl("/")}): home with install command and tiered catalog.
- [LLM.txt](${absoluteUrl("/LLM.txt")}): this file (case alias).
- [Source on GitHub](${REPO_URL}): registry source, demos and tests.
`;

/** llms.txt: overview plus one link per component (https://llmstxt.org). */
export function buildLlmsTxt(metas: Meta[], foundations: Foundation[] = []) {
  const tier1 = metas.filter((m) => m.tier === 1);
  const tier2 = metas.filter((m) => m.tier === 2);
  return [
    header(),
    guides(),
    `## Components\n\n${tier1.map(link).join("\n")}\n`,
    tier2.length ? `## More components\n\n${tier2.map(link).join("\n")}\n` : "",
    foundations.length
      ? `## Optional\n\n${foundations.map((f) => `- ${NAMESPACE}/${f.name}: ${f.description ?? ""}`.trimEnd()).join("\n")}\n- [Full catalog for LLMs](${absoluteUrl("/llms-full.txt")}): every component with install command and polish notes.\n`
      : `## Optional\n\n- [Full catalog for LLMs](${absoluteUrl("/llms-full.txt")}): every component with install command and polish notes.\n`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** llms-full.txt: the same catalog with install commands and polish notes inline. */
export function buildLlmsFullTxt(metas: Meta[]) {
  const sections = metas.map(
    (m) => `## ${m.title}

URL: ${absoluteUrl(docPath(m.slug))}
Install: \`${installCommand(m.slug)}\`

${m.description}

What was polished:
${m.polishNotes.map((n) => `- ${n}`).join("\n")}
`,
  );
  return [header(), guides(), ...sections].join("\n");
}
