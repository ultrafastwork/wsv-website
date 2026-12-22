// Names, links and facts about the product. The only place they are written.
// Facts come from the wsv repository; see .agents/docs/product.md.
import { env } from "virtual:solid-env/client";

export const SITE_NAME = "wsv";
export const SITE_TAGLINE = "Local web server manager for Windows 11";
export const SITE_DESCRIPTION =
	"wsv installs and runs Nginx, PHP and MySQL on Windows 11 and creates WordPress sites on top of them, from a fast command line or a native desktop app.";

/** Public origin, or "" when not configured (development). */
export const SITE_URL: string = env.VITE_SITE_URL ?? "";

export const REPO_URL = "https://github.com/ultrafastwork/wsv";
export const DOCS_URL = `${REPO_URL}#readme`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE.md`;

/** Run in PowerShell 7. */
export const INSTALL_COMMAND =
	"irm https://raw.githubusercontent.com/ultrafastwork/wsv/main/scripts/install.ps1 | iex";
