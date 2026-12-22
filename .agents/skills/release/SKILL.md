---
name: release
description: Verify, commit pending changes, bump the package.json version in its own "vbump: X.Y.Z" commit, create a vX.Y.Z tag, and push main + tag to origin so the GitHub Actions deploy workflow ships the wsv website. Use when the user says "release", "commit and tag", or "commit, bump version, tag and push".
---

# Release (verify → commit → bump → tag → push)

A pushed tag `vX.Y.Z` triggers `.github/workflows/deploy.yml` (`verify-main` → `checks`, the whole `ci.yml` → `deploy`). It deploys only if the tagged commit is on `origin/main`. Pushing `main` alone runs CI only. Background: `.agents/docs/deployments/Deployment-&-Git-Workflow.md`.

Invoking this skill is the user's instruction, for this run only, to commit, tag and push. Never connect to the VPS or re-run a workflow without being asked.

## Steps

1. **Inspect.** `git status --short`, `git diff`, `git branch --show-current`, `git fetch origin`, `git log origin/main..HEAD --oneline`. Not on `main`, behind origin, or no `origin` at all → stop and tell the user. The latest tag (`git tag --sort=-v:refname | Select-Object -First 1`) and `version` in `package.json` should match; if not, ask. The first release has no tag yet: release the version already in `package.json` and skip steps 4 to 6. Nothing new → say so.
2. **Check.** `pnpm format` (review what it changed), then `pnpm check`. Any failure → stop and report the output. The deploy rehearsal only runs in CI; say so.
3. **Commit pending changes** in logical groups. Stage files by name, never `git add -A`. Never stage `.env*` (except `.env.example`), `dist/` or `scratch/`. Subject `type: brief subject`, body with the why and a short list. No mention of AI agents, no co-authors. Write a multi-line message to a temporary file and use `git commit -F <file>`.
4. **Pick the bump** from all commits since the last tag: any `feat:` or breaking change → minor; otherwise patch. Major only if the user asks. A version or level given by the user wins.
5. **Bump** only the `"version"` field in `package.json` with an edit. Do not run `pnpm version`.
6. **Commit it alone**: `git commit -m "vbump: X.Y.Z"`.
7. **Tag**: `git tag -a vX.Y.Z -m "vX.Y.Z"`. If the tag exists, stop and ask.
8. **Push** `main` first, then the tag. No `--force`. If `main` is rejected, stop; the tag is still local.
9. **Report** the commits, old → new version and why, the tag, and which checks ran.

## Don'ts

- Don't skip hooks or amend pushed commits.
- Never move, delete or re-push a tag that is on origin. Fix forward with the next patch version.
- Don't push a new tag to retry a deploy that failed for a server-side reason. That is a re-run of the failed job, which is the user's call.
