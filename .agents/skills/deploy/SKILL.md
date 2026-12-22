---
name: deploy
description: Ship the current work to production (the wsv website) - runs the release skill, then watches the deploy workflow and does the read-only public checks. Use when the user says "deploy", "ship it", or "push to production".
---

# Deploy

Deploying **is** releasing: production updates only when a `vX.Y.Z` tag on `main` is pushed. There is no other path for an agent: no SSH to the VPS, no manual workflow dispatch.

**First read and follow `.agents/skills/release/SKILL.md`.** Then:

1. The first time, ask the user whether the one-time server setup (deployment guide §4) is finished. Until then a tag cannot deploy.
2. Find the run: `gh run list --workflow deploy.yml --limit 1`, then `gh run watch <run-id> --exit-status` in the background.
3. **Green** → the read-only checks in deployment guide §7. Report the run, the tag and the results.
4. **Red** → `gh run view <run-id> --log-failed`; report the job, the step and the relevant lines.
   - `verify-main` or `checks`: nothing touched the server. Fix forward and release the next patch version, with the user's go-ahead.
   - `deploy` before the switch: the old release is still serving. After it: the script has switched back.
   - A server-side cause (certificate, `.env`, pm2, disk) is the user's to fix; they then re-run the failed jobs.

Rolling back is not a deploy: suggest fixing forward. Switching `current` on the server is the user's job (guide §3).
