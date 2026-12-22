#!/usr/bin/env bash
# CI only: rehearses scripts/deploy/release.sh on the runner with a
# throwaway server layout and pm2. No secrets, no SSH.
#
#   1. First release.
#   2. Second release: switch; pm2 runs the new folder.
#   3. Crash: pm2 restarts the app.
#   4. A release whose build fails: the running release stays up unchanged.
#   5. `pnpm pm2:fresh` registers pm2 again from `current`.
#
# Needs: pm2 on PATH and WSV_WEBSITE_HOME (stands in for the CloudPanel site
# folder): a new, empty folder.
set -euo pipefail

src="$(pwd)"
home="${WSV_WEBSITE_HOME:?}"
health_url="http://127.0.0.1:7813/api/health"
release="$src/scripts/deploy/release.sh"

step() { printf '\n== %s\n' "$*"; }
fail() { printf 'REHEARSAL FAILED: %s\n' "$*"; exit 1; }
pid_of() { pm2 pid wsv-website; }
running_from() { readlink -f "/proc/$(pid_of)/cwd"; }
current_release() { readlink -f "$home/current"; }
health_ok() { curl -fsS "$health_url" | jq -e '.data.status == "ok"' > /dev/null; }

mkdir -p "$home"
echo "VITE_SITE_URL=https://wsv.example.test" > "$home/.env"
chmod 600 "$home/.env"

# The "remote": a bare copy of this checkout, plus two commits made in a
# scratch clone: one that builds and one that does not.
git clone --quiet --bare "$src" "$home/repo.git"
good="$(git -C "$src" rev-parse HEAD)"
work="$(mktemp -d)"
git clone --quiet --no-checkout "$home/repo.git" "$work"
git -C "$work" checkout --quiet --detach "$good"
commit() { git -C "$work" -c user.name=rehearsal -c user.email=rehearsal@example.invalid commit --quiet "$@"; }
commit --allow-empty -m "rehearsal: second release"
second="$(git -C "$work" rev-parse HEAD)"
printf '\nexport const broken = ;\n' >> "$work/src/App.tsx"
commit -am "rehearsal: failing build"
bad="$(git -C "$work" rev-parse HEAD)"
git -C "$work" push --quiet origin "$bad:refs/heads/rehearsal"

step "1. First release"
bash "$release" "$good"
first_dir="$(current_release)"
health_ok || fail "health after the first release"
[ "$(running_from)" = "$first_dir" ] || fail "pm2 does not run the first release"
curl -fsS http://127.0.0.1:7813/ | grep -q 'rel="canonical" href="https://wsv.example.test/"' \
	|| fail "VITE_SITE_URL from .env is not in the build"

step "2. Second release"
bash "$release" "$second"
second_dir="$(current_release)"
[ "$second_dir" != "$first_dir" ] || fail "current did not move"
[ "$(running_from)" = "$second_dir" ] || fail "pm2 still runs the old release"
health_ok || fail "health after the second release"

step "3. Crash"
crashed="$(pid_of)"
kill -9 "$crashed"
for _ in $(seq 1 30); do
	pid="$(pid_of || true)"
	if [ -n "$pid" ] && [ "$pid" != "0" ] && [ "$pid" != "$crashed" ] && health_ok; then break; fi
	sleep 1
done
[ "$(pid_of)" != "$crashed" ] || fail "pm2 did not restart the app"
health_ok || fail "health after the crash"
pm2 describe wsv-website | grep -E 'restarts|status'

step "4. Failing build"
before_pid="$(pid_of)"
releases_before=$(find "$home/releases" -mindepth 1 -maxdepth 1 -type d | wc -l)
if bash "$release" "$bad"; then fail "the broken release was deployed"; fi
[ "$(pid_of)" = "$before_pid" ] || fail "the running process was restarted"
[ "$(current_release)" = "$second_dir" ] || fail "current moved"
health_ok || fail "health after the failed build"
releases_after=$(find "$home/releases" -mindepth 1 -maxdepth 1 -type d | wc -l)
[ "$releases_after" -eq "$releases_before" ] || fail "the failed release folder was left behind"

step "5. pm2:fresh"
(cd "$home/current" && pnpm pm2:fresh) || fail "pm2:fresh"
[ "$(running_from)" = "$second_dir" ] || fail "pm2:fresh does not run the current release"
pm2 describe wsv-website | grep -q "script path.*$home/current/server.js" \
	|| fail "pm2 does not store current/server.js"
health_ok || fail "health after pm2:fresh"

step "Rehearsal passed"
pm2 ls
