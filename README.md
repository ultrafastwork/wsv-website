# wsv website

The website of [wsv](https://github.com/ultrafastwork/wsv), a local web server manager for Windows 11: Nginx, PHP, MySQL and WordPress sites from a fast command line or a native desktop app.

Live at <https://wsv.ultrafast.work>.

Server-rendered with SolidJS 2 (start mode of `@solidjs/vite-plugin`, not SolidStart) and Tailwind CSS v4. No database, no sign-in.

## Setup

Requires Node.js 26 or newer and pnpm.

```powershell
pnpm install
pnpm dev
```

The site is at http://localhost:7813. Development and production both use port **7813** (`strictPort`).

`.env` is optional in development. For a production build, copy `.env.example` to `.env` and set `VITE_SITE_URL`: canonical URLs, Open Graph URLs, the sitemap and `robots.txt` use it, and it is baked in at build time.

## Commands

| Command           | Purpose                                      |
| ----------------- | -------------------------------------------- |
| `pnpm dev`        | Dev server on http://localhost:7813          |
| `pnpm build`      | Production build into `dist/`                |
| `pnpm start:prod` | Start the build through `server.js` (`PORT`) |
| `pnpm preview`    | Preview the build with Vite                  |
| `pnpm lint`       | Type-check                                   |
| `pnpm lint:solid` | Solid 2 lint rules (oxlint)                  |
| `pnpm test`       | Unit tests                                   |
| `pnpm format`     | Format files                                 |
| `pnpm check`      | Type-check, Solid lint, tests, build         |

## Where things are

| Path              | What                                                      |
| ----------------- | --------------------------------------------------------- |
| `src/routes/`     | Pages, plus `sitemap.xml`, `robots.txt` and `/api/health` |
| `src/components/` | UI; `seo/` holds the head tags and structured data        |
| `src/content/`    | Product facts, copy and links                             |
| `src/functions/`  | Server functions that pages read through                  |
| `src/server/`     | Server-only: the latest release, security headers         |
| `src/shared/`     | Pure helpers used on both sides                           |
| `.agents/`        | Docs and skills for people and AI agents                  |

The download link and version come from GitHub's latest wsv release, cached for 15 minutes, with a built-in release as the fallback.

## Documentation

- Project rules: [AGENTS.md](AGENTS.md)
- What the site says and the identity: [.agents/docs/product.md](.agents/docs/product.md)
- Deployment: [.agents/docs/deployments/Deployment-&-Git-Workflow.md](.agents/docs/deployments/Deployment-&-Git-Workflow.md)
