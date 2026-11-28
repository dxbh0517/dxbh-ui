#!/usr/bin/env bash
# Installs every dxbh-ui item into a fresh Next.js app from a running registry,
# then type-checks and builds that app. Start the registry first:
#   pnpm build && pnpm start        # serves /r/*.json on :3000
#   pnpm smoke                      # or DXBH_UI_REGISTRY_URL=https://ui.dxbh.dev pnpm smoke
set -euo pipefail

DXBH_UI_REGISTRY_URL="${DXBH_UI_REGISTRY_URL:-${HONE_REGISTRY_URL:-http://localhost:3000}}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

if ! curl -fsS "$DXBH_UI_REGISTRY_URL/r/registry.json" >/dev/null; then
  echo "smoke: no registry at $DXBH_UI_REGISTRY_URL (run pnpm build && pnpm start first)" >&2
  exit 1
fi

items=$(node -e 'console.log(require(process.argv[1]).items.map(i => i.name).join(" "))' "$ROOT/registry.json")

cd "$WORK"
CI=1 pnpm create next-app@16 app --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-pnpm --yes --disable-git
cd app
CI=1 pnpm dlx shadcn@latest init -d -y --no-monorepo
node -e '
  const fs = require("fs");
  const c = JSON.parse(fs.readFileSync("components.json", "utf8"));
  c.registries = { ...(c.registries ?? {}), "@dxbh-ui": process.argv[1] + "/r/{name}.json" };
  fs.writeFileSync("components.json", JSON.stringify(c, null, 2));
' "$DXBH_UI_REGISTRY_URL"

for item in $items; do
  echo "smoke: adding @dxbh-ui/$item"
  CI=1 pnpm dlx shadcn@latest add "@dxbh-ui/$item" -y -o
done

pnpm exec tsc --noEmit
pnpm exec next build
echo "smoke: installed and built $(echo "$items" | wc -w) items"
