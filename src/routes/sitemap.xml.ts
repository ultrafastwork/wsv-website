import type { APIHandler } from "filesystem-routing/api";
import { SITE_URL } from "~/content/site";
import { SITEMAP_PATHS, sitemapXml } from "~/shared/seo";

export const GET: APIHandler = ({ request }) =>
	new Response(
		sitemapXml(SITE_URL || new URL(request.url).origin, SITEMAP_PATHS),
		{
			headers: {
				"Content-Type": "application/xml; charset=utf-8",
				"Cache-Control": "public, max-age=3600",
			},
		},
	);
