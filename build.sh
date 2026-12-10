#!/bin/bash
# Builds a static test site that runs this descriptor with the diagram-animation skill's
# interpreter, using the real app's stylesheet, helpers and anime.js (via --app).
#
# Usage: ./build.sh [out-dir]   (out-dir defaults to /tmp/uma-site)
#
# SKILL_REPO and APP_REPO override the default sibling-directory locations (see test.sh).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_REPO="${SKILL_REPO:-$HERE/../animation-building-skill}"
APP_REPO="${APP_REPO:-$HERE/../nats-nkey-demo-priv}"
OUT="${1:-/tmp/uma-site}"

node "$SKILL_REPO/reference-implementation/renderers/anime-svg/test/build-site.mjs" \
  --descriptor "$HERE/callout-pop-zero-permission-uma/diagram.animation.js" \
  --out "$OUT" \
  --app "$APP_REPO"

echo
echo "built to $OUT — serve it with:"
echo "  python3 -m http.server 8901 --directory $OUT"
