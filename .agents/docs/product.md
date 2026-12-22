# Product: what this site presents

**wsv** is a local web server manager for Windows 11: a command line (`wsv`) and a native desktop app (`wsv-gui`) that install, run and update Nginx, PHP, MySQL and optionally Redis or Valkey, and Mailpit, and create WordPress sites on top of them. Source: `C:\tools\wsv` (read only from here), public repository https://github.com/ultrafastwork/wsv.

The site's job: explain wsv in a few seconds, get people to install it, and answer the first questions. It is static in nature: no accounts, no database, no forms.

## Facts and where they come from

Every claim on the site must be true in the wsv repository today. Check there before writing or changing one; never invent figures, quotes, users or logos.

| Fact                                                        | Source in `C:\tools\wsv`                |
| ----------------------------------------------------------- | --------------------------------------- |
| Features, commands, options                                 | `README.md`, `wsv --help`               |
| Stack versions (Nginx, PHP, MySQL, …)                       | `catalog/stacks.json`                   |
| Speed and memory (`stack status` ~26 ms, wsvd ~2 MB, …)     | `README.md`, "Releases" and "Supervisor". Measured on the author's PC: say so when quoting |
| License                                                     | `LICENSE.md`                            |
| Example versions and ports on the home page (`src/content/home.ts`) | `wsv stack status` |
| App colors                                                  | `crates/wsv-gui/src/ui/theme.rs`        |
| Latest version, size, download link                         | GitHub releases, read live (`src/server/releases.ts`) |

Easy to get wrong:

- **Not "open source".** wsv is **fair source** (FSL-1.1-ALv2): free to use, at work too, except for a competing product. Each release becomes Apache 2.0 after two years.
- The **desktop app is Windows only**. The CLI also runs on Linux and macOS, built from source.
- wsv is for **local development**, not for hosting public sites. Everything listens on 127.0.0.1.
- Installing needs **PowerShell 7** and no administrator rights. Editing the hosts file does ask for elevation.

## Identity

- The name is always lowercase: **wsv**.
- The mark is the folded emerald "W" (`assets/wsv-logo.png` there; redrawn as a vector in `public/favicon.svg` here).
- The app's look is "ink": near-black neutral surfaces, 1px hairlines, no shadows, always dark, a violet (`#5b21b6`) for its main action. On this site emerald from the mark is the accent.
- wsv's README still describes a purple-to-pink mark; the emerald one replaced it.
- Voice: plain and exact, like the app's own messages. Say what happens and give the command.

## Decisions

- **SSR, not prerendered** (December 2026): the only changing data is the latest release, and the download link should be right without a new deploy. See AGENTS.md → Rendering.
- **English only** for now.
- Design proposal: https://claude.ai/artifact/EUfbhCN16jyNsix4EX9oDZ (private to the owner). Approved and built in December 2026: sections in `src/components/home/`, facts in `src/content/home.ts`.
- **Dark now, light later.** Light mode is only new token values; the steps are at the top of `src/app.css`. wsv's windows and terminals (`screen-*`) stay dark in both, like the app.

## App screenshots

`src/assets/app-overview.webp` (1440 x 799) and `app-new-site.webp` (1240 x 925) are real captures of wsv 0.3.0 with no sites. Retake them before launch from the current version, with an example site or two and no personal data, and keep the size attributes in step. The versions in `src/content/home.ts` should match them.

`public/share.png` (1200 x 630) is the share picture; `public/apple-touch-icon.png` is made from `favicon.svg`.

## Not in scope

Sign-in, accounts, payments, a contact form, analytics.
