#!/bin/bash
# Checks this diagram with the diagram-animation skill's tools: the validator (the descriptor, and its
# assets against the app's helpers), then the markup check (the drawing, stylesheet and helpers against the
# markup contract).
#
# SKILL_REPO and APP_REPO override the default sibling-directory locations (a checkout of
# animation-building-skill / nats-nkey-demo-priv next to this project).
#
# Exit code: 0 when both are clean. Otherwise the validator's status if it failed (1 errors, 2 no errors but
# open escalations), else the markup check's (1 errors).
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_REPO="${SKILL_REPO:-$HERE/../animation-building-skill}"
APP_REPO="${APP_REPO:-$HERE/../nats-nkey-demo-priv}"
DESCRIPTOR="$HERE/callout-pop-zero-permission-uma/diagram.animation.js"

echo "== validator ($SKILL_REPO) =="
node "$SKILL_REPO/reference-implementation/core/validator/validate.mjs" \
  "$DESCRIPTOR" \
  --assets "$APP_REPO/spa-server/public/diagram-shared.js"
validator_status=$?

echo
echo "== markup check (against $APP_REPO) =="
node "$SKILL_REPO/reference-implementation/renderers/anime-svg/markup/check.mjs" \
  "$DESCRIPTOR" \
  --app "$APP_REPO"
markup_status=$?

if [ "$validator_status" -ne 0 ]; then exit "$validator_status"; fi
exit "$markup_status"
