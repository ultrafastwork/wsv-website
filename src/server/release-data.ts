import "server-only";
import * as v from "valibot";
import type { Release } from "~/shared/release";

/**
 * The release shown when GitHub does not answer. A real release, so the
 * download still works; raise it now and then (an old one keeps itself up to
 * date after installing).
 */
export const FALLBACK_RELEASE: Release = {
	version: "0.3.1",
	publishedAt: "2026-12-21T17:03:06Z",
	notesUrl: "https://github.com/ultrafastwork/wsv/releases/tag/v0.3.1",
	download: {
		url: "https://github.com/ultrafastwork/wsv/releases/download/v0.3.1/wsv-0.3.1-windows-x86_64.zip",
		size: 10081853,
		sha256: "51b4bd86304cee26aa21f3a8cee5e76a06164b05bfd7c0de4562bb6a013b7a43",
	},
};

const GitHubRelease = v.object({
	tag_name: v.pipe(v.string(), v.regex(/^v\d+\.\d+\.\d+/)),
	published_at: v.string(),
	html_url: v.string(),
	assets: v.array(
		v.object({
			name: v.string(),
			size: v.number(),
			browser_download_url: v.string(),
			digest: v.nullish(v.string()),
		}),
	),
});

const RELEASE_URL_PREFIX = "https://github.com/ultrafastwork/wsv/releases/";

/** Reads GitHub's "latest release" answer; null when it isn't usable. */
export function parseGitHubRelease(data: unknown): Release | null {
	const result = v.safeParse(GitHubRelease, data);
	if (!result.success) return null;
	const release = result.output;
	const download = release.assets.find((asset) =>
		/^wsv-.+-windows-x86_64\.zip$/.test(asset.name),
	);
	if (!download) return null;
	// The site only ever links to downloads of our own repository.
	if (!download.browser_download_url.startsWith(RELEASE_URL_PREFIX))
		return null;
	if (!release.html_url.startsWith(RELEASE_URL_PREFIX)) return null;
	return {
		version: release.tag_name.slice(1),
		publishedAt: release.published_at,
		notesUrl: release.html_url,
		download: {
			url: download.browser_download_url,
			size: download.size,
			sha256: download.digest?.startsWith("sha256:")
				? download.digest.slice("sha256:".length)
				: null,
		},
	};
}
