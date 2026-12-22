#!/usr/bin/env bash
# Builds and starts one release on the server.
#
#   release.sh <git ref>
#
# Run by .github/workflows/deploy.yml after it fetched <ref> into
# $WSV_WEBSITE_HOME/repo.git. The CI rehearsal (scripts/deploy/rehearsal.sh)
# runs it against a throwaway layout. Guide:
# .agents/docs/deployments/Deployment-&-Git-Workflow.md.
#
# Layout ($WSV_WEBSITE_HOME, the CloudPanel site folder ~/htdocs/wsv.ultrafast.work):
#   repo.git/                    bare repository; the deploy fetches into it
#   releases/<time>-<commit>/    one folder per release: code, node_modules, dist
#   current -> releases/...      what pm2 runs
#   .env                         settings, linked into every release. VITE_SITE_URL
#                                is baked in by the build, so it must be there first.
#
# Order: build the new release in its own folder (a failure stops here and
# the running release is untouched), switch `current`, restart pm2, and check
# /api/health. If the new release does not answer, `current` goes back to the
# previous release.
set -euo pipefail

ref="${1:?usage: release.sh <git ref>}"
home="${WSV_WEBSITE_HOME:?set it to the CloudPanel site folder, ~/htdocs/wsv.ultrafast.work}"
repo="$home/repo.git"
releases="$home/releases"
current="$home/current"
env_file="$home/.env"
health_url="${HEALTH_URL:-http://127.0.0.1:7813/api/health}"
keep="${KEEP_RELEASES:-3}"
app="wsv-website"

log() { printf '[release] %s\n' "$*"; }

[ -f "$env_file" ] || { log "Missing $env_file; write it first (see the guide)."; exit 1; }
commit="$(git --git-dir="$repo" rev-parse --verify --quiet "$ref^{commit}")" \
	|| { log "Unknown ref: $ref"; exit 1; }
name="$(date -u +%Y%m%dT%H%M%SZ)-${commit:0:12}"
dir="$releases/$name"
previous=""
if [ -L "$current" ]; then previous="$(readlink -f "$current")"; fi
switched=0

# An unfinished release is removed; a release that was switched to stays
# for inspection (the next deploy prunes it).
cleanup() {
	local status=$?
	if [ "$status" -ne 0 ] && [ "$switched" -eq 0 ] && [ -d "$dir" ]; then
		cd "$home"
		rm -rf "$dir"
		log "Failed before the switch; removed $name. The running release is unchanged."
	fi
}
trap cleanup EXIT

switch_to() {
	ln -sfn "$1" "$current.next"
	mv -Tf "$current.next" "$current"
}

restart() {
	WSV_WEBSITE_APP_DIR="$current" pm2 startOrRestart "$current/ecosystem.config.cjs" --env production
}

# The new process answers /api/health and runs from the expected folder.
healthy() {
	local expected="$1" pid
	for _ in $(seq 1 30); do
		pid="$(pm2 pid "$app" 2>/dev/null || true)"
		if [ -n "$pid" ] && [ "$pid" != "0" ] \
			&& [ "$(readlink -f "/proc/$pid/cwd" 2>/dev/null)" = "$expected" ] \
			&& curl -fsS -o /dev/null "$health_url"; then
			return 0
		fi
		sleep 1
	done
	return 1
}

mkdir -p "$releases"
[ ! -e "$dir" ] || { log "$dir already exists"; exit 1; }
log "Building $name from $ref"
mkdir "$dir"
git --git-dir="$repo" archive "$commit" | tar -x -C "$dir"
printf '%s %s\n' "$commit" "$ref" > "$dir/REVISION"
ln -s "$env_file" "$dir/.env"

# 1. Install and build in the new folder only.
cd "$dir"
pnpm install --frozen-lockfile
pnpm build

# 2. Switch and restart.
log "Switching to $name"
switch_to "$dir"
switched=1
restart

# 3. Check, or go back.
if ! healthy "$(readlink -f "$dir")"; then
	log "Health check failed for $name."
	if [ -n "$previous" ] && [ -d "$previous" ]; then
		switch_to "$previous"
		restart
		pm2 save
		log "Rolled back to $(basename "$previous")."
	fi
	exit 1
fi
pm2 save
log "Running $name"

# 4. Keep the newest $keep releases, plus the previous one.
find "$releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -r | tail -n "+$((keep + 1))" |
	while read -r old; do
		[ "$releases/$old" = "$previous" ] && continue
		rm -rf "${releases:?}/$old"
		log "Pruned release $old"
	done
