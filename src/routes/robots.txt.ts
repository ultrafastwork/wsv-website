import type { APIHandler } from "filesystem-routing/api";
import { SITE_URL } from "~/content/site";

// A route, not a file in public/, because the sitemap's URL must be absolute.
export const GET: APIHandler = ({ request }) => {
	const origin = SITE_URL || new URL(request.url).origin;
	return new Response(
		`User-agent: *\nDisallow: /api/\nDisallow: /_server/\n\nSitemap: ${origin}/sitemap.xml\n`,
		{
			headers: {
				"Content-Type": "text/plain; charset=utf-8",
				"Cache-Control": "public, max-age=3600",
			},
		},
	);
};
