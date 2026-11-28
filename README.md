# hone

Polished React components lifted from real products and finished to one bar: interruptible motion, honest feedback, reduced-motion paths, and no framework lock-in. hone is a [shadcn registry](https://ui.shadcn.com/docs/registry). You install the source, and then it's yours to change.

- **Tailwind v4 + React 19.** Components use shadcn's semantic tokens and add a few of their own (`@hone/style`).
- **Portable.** Nothing imports `next/*`. Icons come from `lucide-react`. No Radix or Base UI (except where a consumer already has them — hone itself does not depend on them).
- **Held to [docs/POLISH.md](docs/POLISH.md),** and `pnpm registry:check` enforces the mechanical rules.
- **Provenance** for every item is in [docs/SOURCES.md](docs/SOURCES.md).

Live docs + registry: set `NEXT_PUBLIC_SITE_URL` on the deploy (Vercel project `hone`). Until then, use a local `pnpm build && pnpm start` and point installs at `http://localhost:3000`.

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

Or install by URL with no configuration:

```sh
npx shadcn@latest add https://<hone-site>/r/copy-button.json
```

The registry is public — no auth headers. Replace `<hone-site>` with the deployed docs URL (or `http://localhost:3000` while developing).

## Components

| Item | What it is |
| --- | --- |
| `@hone/command-palette` | Grouped ⌘K / `/` palette — instant on keyboard, material panel + scrim |
| `@hone/copy-button` | Clipboard copy with blurred icon cross-fade and a live-region announce |
| `@hone/countdown` | Deadline chip on a shared clock; urgent near the end |
| `@hone/data-table` | Sticky header, scroll-edge fades, `aria-sort`, tabular figures |
| `@hone/delta` | Signed change chip; direction and sentiment are separate |
| `@hone/disclosure` | Native `<details>` with interruptible height; optional exclusive group |
| `@hone/local-time` | Hydration-safe local / relative time via `<time dateTime>` |
| `@hone/meter` | Share-of-whole bar; fill animates with `scaleX`, not width |
| `@hone/notification-bell` | Bell + badge + origin-aware popover; `renderLink` for your router |
| `@hone/page-states` | Empty / error / loading shell; shimmer stops under reduced motion |
| `@hone/panel` | Report surface that stacks sections on hairlines |
| `@hone/reveal` | Scroll-in fade+rise; CSS view-timeline with IO fallback |
| `@hone/segmented` | Single-choice control with a sliding thumb; radiogroup semantics |
| `@hone/sparkline` | Server-renderable trend line, no chart library |
| `@hone/star-rating` | Scrubbable stars with pointer capture; `RatingDisplay` for read-only |
| `@hone/stat` | Label + figure + delta tile / strip / row |
| `@hone/tier-slider` | Native range over fixed price tiers; price cross-fades |
| `@hone/trend-chart` | Smoothed line chart; 1:1 crosshair, keyboard inspection |

### More components

| Item | What it is |
| --- | --- |
| `@hone/masonry-lightbox` | Masonry grid → FLIP lightbox with swipe-down dismiss |
| `@hone/parallax-gallery` | CSS scroll-driven column drift; still under reduced motion |
| `@hone/photo-rail` | Fanned hero photo cards; `renderImage`, no `next/image` |
| `@hone/scroll-choreo` | GSAP ScrollTrigger section choreography (optional; needs `gsap`) |
| `@hone/snap-rail` | Drag / flick / wheel / keys onto snap points with velocity handoff |

## Foundations

Pulled in automatically as registry dependencies; install directly to build your own:

| Item | What it is |
| --- | --- |
| `@hone/style` | Easing, duration, material, positive/negative tokens |
| `@hone/spring` | Interruptible spring, `project()`, `rubberband()` |
| `@hone/utils` | `cn()` |
| `@hone/chart-geometry` | Path helpers for sparklines and trend charts |
| `@hone/chart-format` | Locale-aware value formatting for charts |
| `@hone/use-snap-track` | Drag / flick / wheel a track onto snap points |
| `@hone/use-reduced-motion` | Hydration-safe reduced-motion flag |
| `@hone/use-now` | Shared, boundary-aligned clock |
| `@hone/use-client-value` | Browser-only values without hydration mismatch |

## Develop

```sh
pnpm install
pnpm dev                 # docs site on :3000
pnpm gen                 # regenerate registry.json, content/generated.ts, docs/SOURCES.md
pnpm registry:check      # polish and portability rules
pnpm typecheck && pnpm lint && pnpm test
pnpm build               # shadcn build (public/r) + next build
pnpm test:e2e            # Playwright against the production build
pnpm smoke               # install every item into a fresh app (needs HONE_REGISTRY_URL + server)
```

### Adding a component

A component owns exactly these paths, so several can be built in parallel without conflicts:

```
registry/hone/ui/<slug>/<slug>.tsx   source (import other items via @/registry/hone/...)
registry/hone/ui/<slug>/item.json    registry item fragment; file paths are relative to it
content/<slug>/meta.ts               title, tier, sources (full SHAs), polish notes, props
content/<slug>/demo.tsx              default-export demo ("use client"), live + usage snippet
tests/unit/<slug>.test.tsx           unit tests
```

Then run `pnpm gen && pnpm registry:check`. Never hand-edit `registry.json`, `content/generated.ts` or `docs/SOURCES.md`.
