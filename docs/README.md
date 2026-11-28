# dxbh-ui docs

Source-of-truth writing for the registry. The live site at [ui.dxbh.dev](https://ui.dxbh.dev) renders demos and install paths from the same repo.

| File | Audience | Notes |
| --- | --- | --- |
| [POLISH.md](./POLISH.md) | Contributors and reviewers | The motion / feedback / a11y bar. Also published at [/docs/polish](https://ui.dxbh.dev/docs/polish). |
| [SOURCES.md](./SOURCES.md) | Contributors | Provenance for every registry item. **Generated** by `pnpm gen` — do not edit by hand. |

## Related surfaces

- Root [README.md](../README.md) — install, catalog, and develop commands
- [ui.dxbh.dev/llms.txt](https://ui.dxbh.dev/llms.txt) — short catalog for AI agents
- [ui.dxbh.dev/llms-full.txt](https://ui.dxbh.dev/llms-full.txt) — full catalog with polish notes
- [ui.dxbh.dev/robots.txt](https://ui.dxbh.dev/robots.txt) and [sitemap.xml](https://ui.dxbh.dev/sitemap.xml) — crawl discovery

## Namespace

Installable items use the `@dxbh-ui/...` registry namespace. Registry source lives under `registry/dxbh-ui/`.
