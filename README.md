# dxbh-ui

Polished React components lifted from real products and finished to one bar: interruptible motion, honest feedback, reduced-motion paths, and no framework lock-in. dxbh-ui is a [shadcn registry](https://ui.shadcn.com/docs/registry). You install the source, and then it's yours to change.

- **Docs + registry:** [ui.dxbh.dev](https://ui.dxbh.dev)
- **GitHub:** [dxbh0517/dxbh-ui](https://github.com/dxbh0517/dxbh-ui)
- **Mark:** [`public/logo.svg`](public/logo.svg), a cobalt tile cut on two corners holding a geometric capital "D", with a small "UI" outside the tile in the bottom-right notch (also the `app/icon.svg` favicon and the apple touch icon)
- **Tailwind v4 + React 19.** Components use shadcn's semantic tokens and add a few of their own (`@dxbh-ui/style`).
- **Portable.** Nothing imports `next/*`. Icons come from `lucide-react`. No Radix or Base UI (except where a consumer already has them — dxbh-ui itself does not depend on them).
- **Held to [docs/POLISH.md](docs/POLISH.md),** and `pnpm registry:check` enforces the mechanical rules.
- **Provenance** for every item is in [docs/SOURCES.md](docs/SOURCES.md).

Production builds should set `NEXT_PUBLIC_SITE_URL=https://ui.dxbh.dev`. Locally, `pnpm build && pnpm start` serves the docs and `/r/*.json` on `http://localhost:3000`.

## Install

Add the registry to your `components.json` once:

```json
{
  "registries": {
    "@dxbh-ui": "https://ui.dxbh.dev/r/{name}.json"
  }
}
```

Then add items by name:

```sh
npx shadcn@latest add @dxbh-ui/copy-button
```

Or install by URL with no configuration:

```sh
npx shadcn@latest add https://ui.dxbh.dev/r/copy-button.json
```

The registry is public — no auth headers. Point the registry URL at `http://localhost:3000` while developing against a local server.

## Components

| Item | What it is |
| --- | --- |
| `@dxbh-ui/command-palette` | Grouped ⌘K / `/` palette — instant on keyboard, material panel + scrim |
| `@dxbh-ui/copy-button` | Clipboard copy with blurred icon cross-fade and a live-region announce |
| `@dxbh-ui/countdown` | Deadline chip on a shared clock; urgent near the end |
| `@dxbh-ui/data-table` | Sticky header, scroll-edge fades, `aria-sort`, tabular figures |
| `@dxbh-ui/delta` | Signed change chip; direction and sentiment are separate |
| `@dxbh-ui/disclosure` | Native `<details>` with interruptible height; optional exclusive group |
| `@dxbh-ui/local-time` | Hydration-safe local / relative time via `<time dateTime>` |
| `@dxbh-ui/meter` | Share-of-whole bar; fill animates with `scaleX`, not width |
| `@dxbh-ui/notification-bell` | Bell + badge + origin-aware popover; `renderLink` for your router |
| `@dxbh-ui/page-states` | Empty / error / loading shell; shimmer stops under reduced motion |
| `@dxbh-ui/panel` | Report surface that stacks sections on hairlines |
| `@dxbh-ui/reveal` | Scroll-in fade+rise; CSS view-timeline with IO fallback |
| `@dxbh-ui/segmented` | Single-choice control with a sliding thumb; radiogroup semantics |
| `@dxbh-ui/sparkline` | Server-renderable trend line, no chart library |
| `@dxbh-ui/star-rating` | Scrubbable stars with pointer capture; `RatingDisplay` for read-only |
| `@dxbh-ui/stat` | Label + figure + delta tile / strip / row |
| `@dxbh-ui/tier-slider` | Native range over fixed price tiers; price cross-fades |
| `@dxbh-ui/trend-chart` | Smoothed line chart; 1:1 crosshair, keyboard inspection |

### More components

| Item | What it is |
| --- | --- |
| `@dxbh-ui/masonry-lightbox` | Masonry grid → FLIP lightbox with swipe-down dismiss |
| `@dxbh-ui/og-image` | Blueprint Open Graph cards (home / docs / error) for `next/og` |
| `@dxbh-ui/parallax-gallery` | CSS scroll-driven column drift; still under reduced motion |
| `@dxbh-ui/photo-rail` | Fanned hero photo cards; `renderImage`, no `next/image` |
| `@dxbh-ui/scroll-choreo` | GSAP ScrollTrigger section choreography (optional; needs `gsap`) |
| `@dxbh-ui/snap-rail` | Drag / flick / wheel / keys onto snap points with velocity handoff |

## Foundations

Pulled in automatically as registry dependencies; install directly to build your own:

| Item | What it is |
| --- | --- |
| `@dxbh-ui/style` | Easing, duration, material, positive/negative tokens |
| `@dxbh-ui/spring` | Interruptible spring, `project()`, `rubberband()` |
| `@dxbh-ui/utils` | `cn()` |
| `@dxbh-ui/chart-geometry` | Path helpers for sparklines and trend charts |
| `@dxbh-ui/chart-format` | Locale-aware value formatting for charts |
| `@dxbh-ui/use-snap-track` | Drag / flick / wheel a track onto snap points |
| `@dxbh-ui/use-reduced-motion` | Hydration-safe reduced-motion flag |
| `@dxbh-ui/use-now` | Shared, boundary-aligned clock |
| `@dxbh-ui/use-client-value` | Browser-only values without hydration mismatch |

## Docs

| Doc | What it covers |
| --- | --- |
| [docs/POLISH.md](docs/POLISH.md) | Motion, feedback, materials, reduced-motion, accessibility, and portability rules |
| [docs/SOURCES.md](docs/SOURCES.md) | Provenance table (generated — do not hand-edit) |
| [ui.dxbh.dev](https://ui.dxbh.dev) | Live demos, install snippets, and registry JSON |
| [ui.dxbh.dev/llms.txt](https://ui.dxbh.dev/llms.txt) | Agent-readable catalog overview |
| [ui.dxbh.dev/docs/polish](https://ui.dxbh.dev/docs/polish) | The polish bar rendered on the site |

## Develop

```sh
pnpm install
pnpm dev                 # docs site on :3000
pnpm gen                 # regenerate registry.json, content/generated.ts, docs/SOURCES.md
pnpm registry:check      # polish and portability rules
pnpm typecheck && pnpm lint && pnpm test
pnpm build               # shadcn build (public/r) + next build
pnpm test:e2e            # Playwright against the production build
pnpm smoke               # install every item into a fresh app (needs DXBH_UI_REGISTRY_URL + server)
```

### Adding a component

A component owns exactly these paths, so several can be built in parallel without conflicts:

```
registry/dxbh-ui/ui/<slug>/<slug>.tsx   source (import other items via @/registry/dxbh-ui/...)
registry/dxbh-ui/ui/<slug>/item.json    registry item fragment; file paths are relative to it
content/<slug>/meta.ts                  title, tier, sources (full SHAs), polish notes, props
content/<slug>/demo.tsx                 default-export demo ("use client"), live + usage snippet
tests/unit/<slug>.test.tsx              unit tests
```

Then run `pnpm gen && pnpm registry:check`. Never hand-edit `registry.json`, `content/generated.ts` or `docs/SOURCES.md`.
