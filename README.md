# hone

Polished React components lifted from real products and finished to one bar: interruptible motion, honest feedback, reduced-motion paths, and no framework lock-in. hone is a [shadcn registry](https://ui.shadcn.com/docs/registry). You install the source, and then it's yours to change.

- **Tailwind v4 + React 19.** Components use shadcn's semantic tokens and add a few of their own (`@hone/style`).
- **Portable.** Nothing imports `next/*`. Icons come from `lucide-react`. No Radix or Base UI.
- **Held to [docs/POLISH.md](docs/POLISH.md),** and `pnpm registry:check` enforces the mechanical rules.

## Install

Add the registry to your `components.json` once:

```json
{
  "registries": {
    "@hone": "https://<hone-site>/r/{name}.json"
  }
}
```

Then add items by name:

```sh
npx shadcn@latest add @hone/copy-button
```

You can also install by URL with no configuration: `npx shadcn@latest add https://<hone-site>/r/copy-button.json`.

The registry is public, so no auth headers are needed. Replace `<hone-site>` with the deployed docs URL.

## Items

| Item | What it is |
| --- | --- |
| `@hone/copy-button` | Copy to clipboard with a blurred icon cross-fade and a live-region announcement |
| `@hone/style` | Easing, duration, material and positive/negative tokens, plus the reduced-motion base |
| `@hone/spring` | Interruptible spring, `project()` and `rubberband()` |
| `@hone/use-snap-track` | Drag, flick and wheel a track onto snap points |
| `@hone/use-reduced-motion` | Hydration-safe reduced-motion flag |
| `@hone/use-now` | Shared, boundary-aligned clock |
| `@hone/use-client-value` | Browser-only values without hydration mismatch |
| `@hone/utils` | `cn()` |

Provenance for every item is in [docs/SOURCES.md](docs/SOURCES.md).

## Develop

```sh
pnpm install
pnpm dev                 # docs site on :3000
pnpm gen                 # regenerate registry.json, content/generated.ts, docs/SOURCES.md
pnpm registry:check      # polish and portability rules
pnpm typecheck && pnpm lint && pnpm test
pnpm build               # shadcn build (public/r) + next build
pnpm test:e2e            # Playwright against the production build
pnpm smoke               # install every item into a fresh app (needs `pnpm start` running)
```

### Adding a component

A component owns exactly these paths, so several can be built in parallel without conflicts:

```
registry/hone/ui/<slug>/<slug>.tsx   source (import other items via @/registry/hone/...)
registry/hone/ui/<slug>/item.json    registry item fragment; file paths are relative to it
content/<slug>/meta.ts               title, tier, sources (full SHAs), polish notes, props
content/<slug>/demo.tsx              default-export demo, shown live and as the usage snippet
tests/unit/<slug>.test.tsx           unit tests
```

Then run `pnpm gen && pnpm registry:check`. Never hand-edit `registry.json`, `content/generated.ts` or `docs/SOURCES.md`.
