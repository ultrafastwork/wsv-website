// URL rules for SEO, used by PageMeta, the sitemap and the middleware:
// one URL per page, lowercase and without a trailing slash.

/** Every indexable page. A new public page is added here. */
export const SITEMAP_PATHS = ["/"] as const;

export function normalizePath(pathname: string): string {
	const path = pathname.replace(/\/{2,}/g, "/").toLowerCase();
	return path.replace(/\/+$/, "") || "/";
}

/** Not pages: server functions, API, assets and Vite's own dev paths. */
const NOT_A_PAGE = /^\/(?:_server|__|api|assets|@|node_modules|src)/;

/** Where a badly written page URL redirects to (301), or null when it's fine. */
export function redirectPath(pathname: string): string | null {
	if (NOT_A_PAGE.test(pathname)) return null;
	const file = pathname.replace(/\/+$/, "").split("/").pop() ?? "";
	if (file.includes(".")) return null;
	const normal = normalizePath(pathname);
	return normal === pathname ? null : normal;
}

export function sitemapXml(origin: string, paths: readonly string[]): string {
	const urls = paths.map(
		(path) => `\t<url><loc>${new URL(path, origin).href}</loc></url>`,
	);
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		"</urlset>",
		"",
	].join("\n");
}

/** JSON for a <script> element: "<" is escaped so the text can't end it. */
export const serializeJsonLd = (data: object): string =>
	JSON.stringify(data).replace(/</g, "\\u003c");
