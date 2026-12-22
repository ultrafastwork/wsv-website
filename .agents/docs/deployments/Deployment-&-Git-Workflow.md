# 🚀 Deployment & Git Workflow

How the wsv website goes from `main` to production, and how to set the server up from scratch.

The flow: a VPS with CloudPanel and pm2, and tag-driven releases. This site is simpler: **no database, no migrations, no sign-in, no secrets in `.env`**. It has nothing to back up yet; the data and backup folders are created anyway, ready for when it does ([4.4](#44-data-and-backup-folders)).

You do every server and GitHub-settings step yourself. Agent sessions never connect to the VPS; they change the code, the scripts and this guide, and they release (push a tag, which deploys) through the `release` and `deploy` skills in `.agents/skills/`.

> **Status:** the code is on GitHub (<https://github.com/ultrafastwork/wsv-website>). The server is not set up yet; the live site will be <https://wsv.ultrafast.work>. `<site-user>` and `<vps>` below stay placeholders: this repository is public, so the real values are not written here.

**Contents**

1. [At a glance](#1-at-a-glance)
2. [Release a new version](#2-release-a-new-version) (everyday)
3. [Roll back](#3-roll-back)
4. [First-time setup](#4-first-time-setup) (once per server)
5. [How a deploy runs](#5-how-a-deploy-runs)
6. [Gotchas](#6-gotchas)
7. [Checks on the real domain](#7-checks-on-the-real-domain)
8. [Safety checklist](#8-safety-checklist)

---

## 1. At a glance

| Topic        | How it works                                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| Trigger      | Push a tag `vX.Y.Z`. Pushing `main` alone deploys nothing (it runs CI).                                        |
| Guard        | The tagged commit must be on `origin/main`, or the deploy aborts (`verify-main`).                              |
| Checks       | The whole CI workflow (format, type-check, Solid lint, tests, build, page checks, deploy rehearsal) runs first. |
| Build        | **On the VPS**, in a **new release folder**. The running release is untouched until the new one works.         |
| Switch       | A `current` symlink moves to the new release; pm2 restarts; `/api/health` must answer, or `current` moves back. |
| SSH login    | A dedicated Ed25519 key (`SSH_KEY` secret) as the CloudPanel site user.                                        |
| VPS → GitHub | The job's temporary read-only `GITHUB_TOKEN`. Nothing is stored on the server.                                 |
| Environments | Production only.                                                                                               |

| Component       | Setup                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Server panel    | CloudPanel v2, a Node.js site for `wsv.ultrafast.work`, app port **7813**                                       |
| App             | Solid 2 start mode, `dist/server/node.js` started by [`server.js`](../../../server.js) on `127.0.0.1:7813` |
| Node on the VPS | **nvm**, version pinned in the workflow (`NODE_VERSION`, 26.15.1)                                     |
| Process manager | pm2, one process `wsv-website` from [`ecosystem.config.cjs`](../../../ecosystem.config.cjs)           |
| Package manager | pnpm (version from `packageManager` in `package.json`)                                                |

```
HTTPS ──> CloudPanel nginx ──> 127.0.0.1:7813 ──> pm2 "wsv-website" ──> ~/htdocs/wsv.ultrafast.work/current/server.js
```

### Server layout

```
~/htdocs/wsv.ultrafast.work/             CloudPanel site folder
  .env                                   settings (mode 600), linked into every release
  repo.git/                              bare repository; each deploy fetches the tag into it
  releases/
    20270110T101500Z-<commit>/           code, node_modules, dist, REVISION
  current -> releases/20270110T101500Z-<commit>    what pm2 runs
~/wsv-website-data/                      mode 700, outside the site folder; empty for now
  backups/                               mode 700
```

The site folder is **not a git checkout**, and the app is **not rebuilt in place**. The deploy keeps the newest three releases plus the previous one.

---

## 2. Release a new version

1. Run the checks: `pnpm check`.
2. Bump `version` in `package.json` and commit it alone: `vbump: X.Y.Z`.
3. Tag it: `git tag -a vX.Y.Z -m "vX.Y.Z"`.
4. Push `main` first, then the tag:

   ```powershell
   git push origin main
   git push origin vX.Y.Z
   ```

5. Watch **Actions → Deploy** until `verify-main`, `checks` and `deploy` are green, then open the site.

The `release` skill does steps 1–4; the `deploy` skill also does step 5 and the checks in [7](#7-checks-on-the-real-domain).

**Rules**

- **Never move or re-push a tag that is already on origin.** Fix forward with a new patch version.
- A new **wsv** release needs no deploy here: the site reads the latest version from GitHub (cached for 15 minutes). Raise `FALLBACK_RELEASE` in `src/server/release-data.ts` now and then.

---

## 3. Roll back

**Preferred: fix forward.** `git revert <commit>` on `main`, bump the patch version, tag, push.

**Fast: switch back to the previous release.** It is still on disk; nothing is rebuilt. As the site user:

```bash
site=~/htdocs/wsv.ultrafast.work
cd "$site"
ls -1 releases                         # newest last; pick the one before current
readlink current                       # the bad one
ln -sfn "$site/releases/<previous>" current.next && mv -Tf current.next current
source ~/.nvm/nvm.sh && nvm use 26.15.1
WSV_WEBSITE_APP_DIR="$site/current" pm2 startOrRestart current/ecosystem.config.cjs --env production
pm2 save
curl -fsS http://127.0.0.1:7813/api/health
```

---

## 4. First-time setup

Do this once per server, in order. The site runs under **its own CloudPanel site user**, so every per-user step is done for that user, even when other sites on the same VPS already have it.

### 4.1 CloudPanel site, DNS, certificate

1. **Sites → Add Site → Create a Node.js Site**: the domain, the newest Node.js version offered (pm2 uses the nvm version from 4.6 instead), **App Port `7813`**. Note the **site user** and its password.
2. **DNS**: an `A` record `wsv.ultrafast.work` → the VPS IP. Check from the PC: `Resolve-DnsName wsv.ultrafast.work`.
3. **SSL/TLS → Actions → New Let's Encrypt Certificate**, once DNS resolves.
4. No database and no vhost change.

Check that the port is free, as the site user:

```bash
ss -ltn | grep -c ':7813 '
# 0
```

Check the certificate from the PC before the first tag (502 is fine: nothing listens yet):

```powershell
curl.exe -sS -o NUL -w "%{http_code}`n" https://wsv.ultrafast.work/
```

### 4.2 SSH key for GitHub Actions

You create the pair on Windows, then hand off both halves. **Neither half stays on your PC.** Background: [the SSH key doc](Set-Up-SSH-Key-Based-Login-from-Windows-11-to-Ubuntu-24.04.md).

```powershell
# 1. Create the pair (Enter twice: empty passphrase; Actions can't type one)
ssh-keygen -t ed25519 -C "github-actions-deploy-wsv-website" -f $HOME\.ssh\wsv-website-deploy-key

# 2. Install the public half for the site user (asks for the password once)
Get-Content $HOME\.ssh\wsv-website-deploy-key.pub | ssh <site-user>@<vps> "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"

# 3. Test: must log in WITHOUT a password, then `exit`
ssh -i $HOME\.ssh\wsv-website-deploy-key <site-user>@<vps>

# 4. Store the private half as the SSH_KEY secret
Get-Content $HOME\.ssh\wsv-website-deploy-key -Raw | gh secret set SSH_KEY --repo ultrafastwork/wsv-website

# 5. Delete both files from the PC
Remove-Item $HOME\.ssh\wsv-website-deploy-key, $HOME\.ssh\wsv-website-deploy-key.pub
```

### 4.3 Git on the VPS

From here on, work on the VPS as the **site user** (`ssh <site-user>@<vps>`).

**Check git** (any 2.x; the deploy uses `git init --bare`, `fetch` and `archive`, plus `tar` and `curl`):

```bash
git --version && tar --version | head -1 && curl --version | head -1
```

Not found? As root: `apt update && apt install -y git` (the site user has no `sudo`).

**Check the git identity** (a new site user has none):

```bash
git config --global --get user.name
git config --global --get user.email
```

If either is empty, set it to your name and your GitHub no-reply address (GitHub → Settings → Emails; the same values as for the other site users). Deploys never commit, but any commit you make by hand on the server needs an identity.

```bash
git config --global user.name "<your name>"
git config --global user.email "<id>+<username>@users.noreply.github.com"
```

**Pull by hand (optional).** Clone **outside the site folder**. The repository is public, so this needs no SSH key or token:

```bash
git clone https://github.com/ultrafastwork/wsv-website.git ~/wsv-website-src
```

Never `git init`, clone or pull inside `~/htdocs/wsv.ultrafast.work`: the deploy owns that folder, and pm2 runs `current`, not a checkout. If CloudPanel left a `.git` folder there, remove it. A manual pull never updates the live site; a tag does ([2](#2-release-a-new-version)).

> ⚠️ Don't add a `url.<…>.insteadOf` rule to the global git config: it would rewrite the deploy's HTTPS fetch.

### 4.4 Data and backup folders

As the site user, create them **outside** the site folder, so that deploys never touch them:

```bash
mkdir -p ~/wsv-website-data/backups
chmod 700 ~/wsv-website-data ~/wsv-website-data/backups
ls -ld ~/wsv-website-data ~/wsv-website-data/backups     # drwx------ on both
```

Both stay empty for now: the site stores no data, and nothing in the app or the deploy uses these folders. `DATA_DIR` and `BACKUP_DIR` in `.env` point to them ([4.5](#45-env)). So there is no backup cron job either. When the site gets data of its own, keep it in `~/wsv-website-data`, and add a backup command and its cron job in the same change.

### 4.5 `.env`

As the site user. It must exist **before** the first deploy, because `VITE_SITE_URL` is baked in at build time:

```bash
cd ~/htdocs/wsv.ultrafast.work
cat > .env <<EOF
VITE_SITE_URL=https://wsv.ultrafast.work
DATA_DIR=$HOME/wsv-website-data
BACKUP_DIR=$HOME/wsv-website-data/backups
EOF
chmod 600 .env
cat .env     # no trailing slash on the URL; both paths start with /home/
```

The shell fills in `$HOME` while writing the file. When editing `.env` by hand, write the full path: `~` and `$HOME` do not work inside it.

Don't add `PORT`, `HOST` or `NODE_ENV`: `ecosystem.config.cjs` sets them. Leave CloudPanel's placeholder files.

> ⚠️ Changing `VITE_SITE_URL` later needs a **new release**. A pm2 restart is not enough.

### 4.6 Node, pnpm and pm2

As the site user, no `sudo`:

```bash
ls ~/.nvm/nvm.sh && source ~/.nvm/nvm.sh && nvm --version
# missing? curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash && source ~/.nvm/nvm.sh

nvm install 26.15.1 && nvm alias default 26.15.1     # must match NODE_VERSION in deploy.yml

pnpm --version
# missing? curl -fsSL https://get.pnpm.io | sh - && source ~/.bashrc   (not corepack)

pm2 --version
# missing? npm install -g pm2

# Final check, the way the workflow loads things:
bash -c 'source ~/.nvm/nvm.sh && nvm use 26.15.1 >/dev/null && export PNPM_HOME="$HOME/.local/share/pnpm" PATH="$HOME/.local/share/pnpm:$PATH" && node --version && pnpm --version && pm2 --version'
```

> ⚠️ Don't set `NODE_ENV=production` in the site user's shell: the build needs dev dependencies.

### 4.7 Start pm2 on boot

```bash
# site user: print the command for root
source ~/.nvm/nvm.sh && nvm use 26.15.1
pm2 startup systemd
```

As **root**, paste the printed line (without the leading `sudo`). Then, as the site user:

```bash
pm2 save
systemctl is-enabled pm2-$(whoami)    # enabled
pm2 install pm2-logrotate && pm2 set pm2-logrotate:max_size 10M && pm2 set pm2-logrotate:retain 14
```

### 4.8 GitHub repository

The code needs a repository with `main` pushed, and Actions enabled (Settings → Actions → General).

### 4.9 GitHub secrets and variable

| Kind     | Name           | Value                                                |
| -------- | -------------- | ---------------------------------------------------- |
| Secret   | `SSH_HOST`     | VPS IP or hostname                                   |
| Secret   | `SSH_USERNAME` | This site's CloudPanel site user                     |
| Secret   | `SSH_KEY`      | Private key incl. `BEGIN`/`END` lines (4.2)          |
| Variable | `SITE_DOMAIN`  | `wsv.ultrafast.work`, without `https://`. Also the folder name in `~/htdocs/` |

```powershell
gh secret set SSH_HOST --repo ultrafastwork/wsv-website        # prompts for the value
gh secret set SSH_USERNAME --repo ultrafastwork/wsv-website
gh variable set SITE_DOMAIN --body wsv.ultrafast.work --repo ultrafastwork/wsv-website
```

For an SSH port other than `22`, add `port:` to the `appleboy/ssh-action` step.

### 4.10 First deploy

Push the first tag ([2](#2-release-a-new-version)). Then on the VPS:

```bash
source ~/.nvm/nvm.sh && nvm use 26.15.1
pm2 ls                                             # wsv-website → online
pm2 describe wsv-website | grep 'script path'      # …/htdocs/wsv.ultrafast.work/current/server.js
cat ~/htdocs/wsv.ultrafast.work/current/REVISION
curl -fsS http://127.0.0.1:7813/api/health         # {"data":{"status":"ok"}}
```

Script path not `…/current/server.js`? `cd ~/htdocs/wsv.ultrafast.work/current && pnpm pm2:fresh`.

---

## 5. How a deploy runs

```
git push origin vX.Y.Z → GitHub Actions (.github/workflows/deploy.yml)
  job 1  verify-main   is the tagged commit on origin/main?           no → abort
  job 2  checks        .github/workflows/ci.yml on the tag             fail → abort
  job 3  deploy        SITE_DOMAIN set, public certificate trusted?    no → abort, server untouched
                       SSH into the VPS as the site user
         → load Node via nvm; standalone pnpm on PATH
         → git fetch main + tags into repo.git   (job GITHUB_TOKEN, then unset)
         → run scripts/deploy/release.sh, taken from the tagged commit:
             1. git archive <tag> into releases/<time>-<commit>; link .env;
                pnpm install --frozen-lockfile; pnpm build    fail → remove the folder, stop
             2. current → new release; pm2 startOrRestart
             3. /api/health from the new folder within 30 s   fail → current back, restart, stop
             4. pm2 save; prune old releases
         → public checks: /api/health; http → https; port 7813 closed;
                          /.env, /repo.git/HEAD, /current/server.js not served
```

CI rehearses this on every push to `main` (`scripts/deploy/rehearsal.sh`: two releases, a crash, a failing build, `pm2:fresh`).

---

## 6. Gotchas

- **pm2 runs `current/server.js`, not `dist/server/node.js`.** The generated `node.js` only listens when it is `process.argv[1]`; under pm2 it would show "online" without listening (nginx → 502).
- **`WSV_WEBSITE_APP_DIR` must be set on `startOrRestart`**, or pm2 keeps running an old release folder. The scripts do this.
- **No canonical URL in the page source?** `VITE_SITE_URL` was missing from `.env` when the release was built. Fix `.env`, release again.
- **An old wsv version on the site?** GitHub did not answer (`pm2 logs wsv-website | grep '\[releases\]'`). The site keeps the last known release, and the download still works.
- **Self-signed certificate on the first deploy**: issue Let's Encrypt (4.1), then **Re-run failed jobs**. Don't push a new tag for it.
- **Changing the Node version**: update `NODE_VERSION` in `deploy.yml` and both `node-version` lines in `ci.yml`. **Before pushing the tag**, as the site user: `nvm install <version> && nvm alias default <version> && npm install -g pm2`. Afterwards `pm2 update` and redo 4.7.
- **Deleting the CloudPanel site deletes the site user's whole home.** That includes `~/wsv-website-data` and its backups. Nothing there is irreplaceable today (`.env` holds one public URL and two paths, the data folder is empty); once there is data, copy the backups off the server first.
- **Port 7813 on the PC too.** `pnpm dev` stops if it is taken (`strictPort`); free it rather than changing it.

---

## 7. Checks on the real domain

Read-only; a session can run them from the PC once the site is deployed:

```powershell
curl.exe -fsS https://wsv.ultrafast.work/api/health                                                   # {"data":{"status":"ok"}}
curl.exe -sI http://wsv.ultrafast.work/ | Select-String -Pattern '^(HTTP|Location)'                    # 301 → https://
curl.exe -s https://wsv.ultrafast.work/ | Select-String -Pattern 'rel="canonical"[^>]+' | ForEach-Object { $_.Matches.Value }
curl.exe -s https://wsv.ultrafast.work/robots.txt                                                      # Sitemap: https://wsv.ultrafast.work/sitemap.xml
curl.exe -s -o NUL -w "%{http_code}`n" https://wsv.ultrafast.work/no-such-page                         # 404
curl.exe -sI https://wsv.ultrafast.work/ | Select-String content-security-policy
```

Yours: submit the sitemap in Google Search Console, and check that the app comes back after a crash and a reboot.

---

## 8. Safety checklist

1. **Dedicated deploy key** for this site user only; never a personal access token on the server.
2. **Least privilege.** Deploy as the site user, never root.
3. **Secrets** live in GitHub Secrets (`SSH_*`) only. Never in the repository, `.agents/`, logs or chat.
4. **Only tags on `main` deploy**, and only after the full CI passes.
5. **No overlapping deploys** (`concurrency`).
6. **Fail without an outage.** Build in a new folder; a failed health check switches back.
