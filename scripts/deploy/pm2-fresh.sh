#!/usr/bin/env bash
# Registers the pm2 process again from the `current` release.
#
#   pnpm pm2:fresh        (on the server, as the site user, in any release)
#
# Builds nothing: the release script has already built `current`. Use it when
# `pm2 describe wsv-website` shows a script path that is not
# .../current/server.js, after changing ecosystem.config.cjs, or after a Node
# version change. `pm2 delete` stops the app for a few seconds.
# Guide: .agents/docs/deployments/Deployment-&-Git-Workflow.md.
set -euo pipefail

# This file is <site folder>/releases/<release>/scripts/deploy/pm2-fresh.sh.
home="${WSV_WEBSITE_HOME:-$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/../../../.." && pwd)}"
current="$home/current"
health_url="${HEALTH_URL:-http://127.0.0.1:7813/api/health}"
app="wsv-website"

[ -L "$current" ] || { echo "[pm2-fresh] No release at $current; deploy first."; exit 1; }

pm2 delete "$app" > /dev/null 2>&1 || true
WSV_WEBSITE_APP_DIR="$current" pm2 start "$current/ecosystem.config.cjs" --env production

for _ in $(seq 1 30); do
	if curl -fsS -o /dev/null "$health_url"; then
		pm2 save
		echo "[pm2-fresh] $app runs $(readlink -f "$current") and answers $health_url"
		exit 0
	fi
	sleep 1
done
echo "[pm2-fresh] $health_url did not answer; see: pm2 logs $app --lines 50"
exit 1
