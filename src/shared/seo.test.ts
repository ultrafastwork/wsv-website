import { describe, expect, it } from "vitest";
import { redirectPath, serializeJsonLd, sitemapXml } from "./seo";

describe("redirectPath", () => {
	it("sends every spelling of a page to one URL", () => {
		expect(redirectPath("/Download/")).toBe("/download");
		expect(redirectPath("//download")).toBe("/download");
	});

	it("leaves normal pages, files and endpoints alone", () => {
		for (const path of [
			"/",
			"/download",
			"/favicon.ico",
			"/_server/data/Ab",
			"/assets/App-X1.js",
			"/api/health",
			"/@vite/client",
			"/__solid/diagnostics",
		])
			expect(redirectPath(path)).toBeNull();
	});
});

it("writes absolute sitemap URLs", () => {
	const xml = sitemapXml("https://site.test", ["/", "/download"]);
	expect(xml).toContain("<loc>https://site.test/</loc>");
	expect(xml).toContain("<loc>https://site.test/download</loc>");
});

it("keeps JSON-LD from closing its script element", () => {
	expect(serializeJsonLd({ a: "</script>" })).not.toContain("</script>");
});
